package com.mgt.controller;

import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/payment-flow")
public class PaymentFlowController {
    private final JdbcTemplate jdbc;
    private final SecureRandom random = new SecureRandom();

    public PaymentFlowController(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    private int uid(Authentication auth) {
        Object d = auth.getDetails();
        if (d instanceof Claims c && c.get("uid") instanceof Number n) return n.intValue();
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }

    private String role(Authentication auth) {
        Object d = auth.getDetails();
        return d instanceof Claims c ? String.valueOf(c.get("role")) : "";
    }

    @GetMapping("/checkout/{eventId}")
    public Map<String,Object> checkout(@PathVariable int eventId, Authentication auth) {
        if (!"ATTENDEE".equalsIgnoreCase(role(auth))) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        Map<String,Object> event = jdbc.queryForMap("SELECT id,name,event_date,location,category,capacity,price,status FROM events WHERE id=?", eventId);
        String status = String.valueOf(event.get("status"));
        if (!(status.equalsIgnoreCase("Upcoming") || status.equalsIgnoreCase("Active")))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking is closed for this event");
        Integer sold = jdbc.queryForObject("SELECT COALESCE(SUM(seats),0) FROM bookings WHERE event_id=? AND status IN ('Confirmed','Pending')", Integer.class, eventId);
        event.put("availableSeats", Math.max(0, ((Number)event.get("capacity")).intValue() - (sold == null ? 0 : sold)));
        event.put("paymentMethods", List.of("bKash Demo", "Nagad Demo", "Card Demo", "Cash/Manual"));
        event.put("ticketCategories", List.of("General", "VIP", "VVIP", "Student", "Group"));
        event.put("ticketCategoryPrices", categoryPrices(money(event.get("price"))));
        return event;
    }

    @PostMapping("/coupon")
    public Map<String,Object> coupon(@RequestBody Map<String,Object> body) {
        String code = String.valueOf(body.getOrDefault("code", "")).trim().toUpperCase();
        BigDecimal amount = money(body.get("amount"));
        List<Map<String,Object>> rows = jdbc.queryForList("SELECT * FROM coupons WHERE code=? AND is_active=TRUE AND (expires_at IS NULL OR expires_at>NOW())", code);
        if (rows.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired coupon");
        Map<String,Object> c = rows.get(0);
        BigDecimal min = money(c.get("min_amount"));
        if (amount.compareTo(min) < 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Minimum order amount is BDT " + min);
        int maxUses = c.get("max_uses") == null ? Integer.MAX_VALUE : ((Number)c.get("max_uses")).intValue();
        int used = c.get("used_count") == null ? 0 : ((Number)c.get("used_count")).intValue();
        if (used >= maxUses) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Coupon usage limit reached");
        BigDecimal discount = "PERCENT".equalsIgnoreCase(String.valueOf(c.get("discount_type")))
                ? amount.multiply(money(c.get("discount_value"))).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP)
                : money(c.get("discount_value"));
        if (discount.compareTo(amount) > 0) discount = amount;
        return Map.of("code", code, "discount", discount, "payable", amount.subtract(discount));
    }

    @PostMapping("/pay")
    @Transactional
    public ResponseEntity<?> pay(@RequestBody Map<String,Object> body, Authentication auth, HttpServletRequest request) {
        if (!"ATTENDEE".equalsIgnoreCase(role(auth))) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        int userId = uid(auth);
        int eventId = ((Number)body.get("eventId")).intValue();
        int seats = Math.max(1, ((Number)body.getOrDefault("seats", 1)).intValue());
        String ticketType = sanitizeTicketType(body.getOrDefault("ticketType", "General"));
        String method = String.valueOf(body.getOrDefault("method", "bKash Demo"));
        String couponCode = String.valueOf(body.getOrDefault("couponCode", "")).trim().toUpperCase();
        boolean simulateFailure = Boolean.TRUE.equals(body.get("simulateFailure"));

        Map<String,Object> event = jdbc.queryForMap("SELECT * FROM events WHERE id=? FOR UPDATE", eventId);
        String eventStatus = String.valueOf(event.get("status"));
        if (!(eventStatus.equalsIgnoreCase("Upcoming") || eventStatus.equalsIgnoreCase("Active")))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking is closed");
        int capacity = ((Number)event.get("capacity")).intValue();
        Integer sold = jdbc.queryForObject("SELECT COALESCE(SUM(seats),0) FROM bookings WHERE event_id=? AND status IN ('Confirmed','Pending')", Integer.class, eventId);
        if ((sold == null ? 0 : sold) + seats > capacity) throw new ResponseStatusException(HttpStatus.CONFLICT, "Not enough seats available");

        Map<String,Object> user = jdbc.queryForMap("SELECT id,name,email FROM app_users WHERE id=?", userId);
        BigDecimal unitPrice = categoryPrice(money(event.get("price")), ticketType);
        BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(seats));
        BigDecimal serviceCharge = subtotal.signum() == 0 ? BigDecimal.ZERO : subtotal.multiply(new BigDecimal("0.02")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal discount = BigDecimal.ZERO;
        if (!couponCode.isBlank()) {
            Map<String,Object> c = coupon(Map.of("code", couponCode, "amount", subtotal));
            discount = money(c.get("discount"));
        }
        BigDecimal payable = subtotal.add(serviceCharge).subtract(discount).max(BigDecimal.ZERO);
        String transactionId = "TXN-" + System.currentTimeMillis() + "-" + (1000 + random.nextInt(9000));

        if (simulateFailure || method.toLowerCase().contains("fail")) {
            jdbc.update("INSERT INTO payment_attempts(user_id,event_id,method,amount,status,transaction_id,failure_reason) VALUES(?,?,?,?,?,?,?)",
                    userId,eventId,method,payable,"FAILED",transactionId,"Demo payment declined");
            return ResponseEntity.status(HttpStatus.PAYMENT_REQUIRED).body(Map.of("status","FAILED","transactionId",transactionId,"message","Payment was declined in demo mode"));
        }

        String bookingStatus = payable.signum() == 0 ? "Confirmed" : "Confirmed";
        jdbc.update("INSERT INTO bookings(user_name,event_name,booking_date,seats,total,status,user_id,event_id) VALUES(?,?,?,?,?,?,?,?)",
                user.get("name"), event.get("name"), LocalDate.now().toString(), seats, payable, bookingStatus, userId, eventId);
        Integer bookingId = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Integer.class);

        jdbc.update("INSERT INTO payments(user_name,event_name,amount,method,payment_date,status,user_id,event_id,booking_id,transaction_id,gateway_reference,currency,service_charge,discount,refund_status,refundable_amount,refunded_amount) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                user.get("name"), event.get("name"), payable, method, LocalDate.now().toString(), "Success", userId, eventId, bookingId,
                transactionId, "DEMO-" + UUID.randomUUID(), "BDT", serviceCharge, discount, "None", payable, BigDecimal.ZERO);
        Integer paymentId = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Integer.class);

        String ticketNo = "AYJ-" + LocalDate.now().toString().replace("-", "") + "-" + (100000 + random.nextInt(900000));
        String qrToken = UUID.randomUUID().toString();
        jdbc.update("INSERT INTO tickets(event_id,user_id,booking_id,payment_id,ticket_no,qr_token,ticket_type,price,seats,attendee_name,attendee_email,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
                eventId,userId,bookingId,paymentId,ticketNo,qrToken,ticketType,payable,seats,user.get("name"),user.get("email"),"VALID");
        Integer ticketId = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Integer.class);
        jdbc.update("UPDATE payments SET ticket_id=? WHERE id=?", ticketId, paymentId);
        if (!couponCode.isBlank()) jdbc.update("UPDATE coupons SET used_count=used_count+1 WHERE code=?", couponCode);
        jdbc.update("INSERT INTO payment_attempts(user_id,event_id,booking_id,method,amount,status,transaction_id) VALUES(?,?,?,?,?,?,?)",
                userId,eventId,bookingId,method,payable,"SUCCESS",transactionId);
        jdbc.update("INSERT INTO user_notifications(user_id,title,message,type,action_url) VALUES(?,?,?,?,?)",
                userId,"Payment successful","Your booking for "+event.get("name")+" is confirmed. Ticket: "+ticketNo,"PAYMENT","/tickets/"+ticketId);
        jdbc.update("INSERT INTO audit_logs(user_email,role_name,action_name,entity_type,entity_id,details,ip_address) VALUES(?,?,?,?,?,?,?)",
                auth.getName(),role(auth),"PAYMENT_SUCCESS","PAYMENT",paymentId,"Demo payment completed: "+transactionId,request.getRemoteAddr());

        return ResponseEntity.ok(Map.of(
                "status","SUCCESS","bookingId",bookingId,"paymentId",paymentId,"ticketId",ticketId,
                "transactionId",transactionId,"ticketNo",ticketNo,"qrToken",qrToken,"amount",payable,
                "message","Payment successful and ticket generated"
        ));
    }

    @GetMapping("/receipt/{paymentId}")
    public Map<String,Object> receipt(@PathVariable int paymentId, Authentication auth) {
        int userId = uid(auth);
        List<Map<String,Object>> rows = jdbc.queryForList("SELECT p.*,e.event_date,e.location,t.ticket_no,t.qr_token,t.ticket_type,t.seats FROM payments p JOIN events e ON e.id=p.event_id LEFT JOIN tickets t ON t.id=p.ticket_id WHERE p.id=? AND (p.user_id=? OR UPPER(?)='ADMIN')", paymentId,userId,role(auth));
        if (rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return rows.get(0);
    }

    @GetMapping(value="/tickets/{ticketId}/qr", produces="image/png")
    public ResponseEntity<byte[]> ticketQr(@PathVariable int ticketId, Authentication auth) throws Exception {
        int userId = uid(auth);
        List<Map<String,Object>> rows = jdbc.queryForList("SELECT qr_token,ticket_no FROM tickets WHERE id=? AND (user_id=? OR UPPER(?)='ADMIN')", ticketId,userId,role(auth));
        if (rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        Map<String,Object> row=rows.get(0);
        String payload="AYOJON|"+row.get("ticket_no")+"|"+row.get("qr_token");
        BitMatrix matrix=new QRCodeWriter().encode(payload, BarcodeFormat.QR_CODE, 320, 320);
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        MatrixToImageWriter.writeToStream(matrix,"PNG",out);
        return ResponseEntity.ok().header("Cache-Control","no-store").body(out.toByteArray());
    }

    @GetMapping("/tickets/my")
    public List<Map<String,Object>> myTickets(Authentication auth) {
        return jdbc.queryForList("SELECT t.*,e.name event_name,e.event_date,e.location,p.transaction_id,p.method payment_method,p.amount payment_amount,p.status payment_status,p.refund_status FROM tickets t JOIN events e ON e.id=t.event_id LEFT JOIN payments p ON p.id=t.payment_id WHERE t.user_id=? ORDER BY t.id DESC", uid(auth));
    }

    @PatchMapping("/tickets/{ticketId}/cancel")
    @Transactional
    public Map<String,Object> cancelTicket(@PathVariable int ticketId, @RequestBody(required = false) Map<String,Object> body, Authentication auth, HttpServletRequest request) {
        if (!"ATTENDEE".equalsIgnoreCase(role(auth))) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        int userId = uid(auth);
        List<Map<String,Object>> rows = jdbc.queryForList("""
                SELECT t.id,t.status,t.payment_id,t.booking_id,t.ticket_no,t.checked_in_at,p.amount,p.status payment_status,e.name event_name
                FROM tickets t
                JOIN events e ON e.id=t.event_id
                LEFT JOIN payments p ON p.id=t.payment_id
                WHERE t.id=? AND t.user_id=?
                """, ticketId, userId);
        if (rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found");
        Map<String,Object> ticket = rows.get(0);
        String status = String.valueOf(ticket.get("status"));
        if (!"VALID".equalsIgnoreCase(status)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only valid tickets can be cancelled");
        if (ticket.get("checked_in_at") != null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Checked-in tickets cannot be cancelled");
        Integer paymentId = ticket.get("payment_id") == null ? null : ((Number) ticket.get("payment_id")).intValue();
        Integer bookingId = ticket.get("booking_id") == null ? null : ((Number) ticket.get("booking_id")).intValue();
        BigDecimal amount = money(ticket.get("amount"));
        String reason = String.valueOf(body == null ? "" : body.getOrDefault("reason", "Ticket cancelled by attendee")).trim();
        if (reason.isBlank()) reason = "Ticket cancelled by attendee";

        Integer existing = jdbc.queryForObject("SELECT COUNT(*) FROM refunds WHERE ticket_id=? AND status IN ('Requested','Approved')", Integer.class, ticketId);
        if (existing != null && existing > 0) throw new ResponseStatusException(HttpStatus.CONFLICT, "Refund request already exists");

        jdbc.update("UPDATE tickets SET status='CANCEL_REQUESTED' WHERE id=?", ticketId);
        if (bookingId != null) jdbc.update("UPDATE bookings SET status='Cancel Requested' WHERE id=?", bookingId);
        if (paymentId != null) jdbc.update("UPDATE payments SET status='Refund Requested', refund_status='Requested', refundable_amount=? WHERE id=?", amount, paymentId);
        jdbc.update("INSERT INTO refunds(ticket_id,user_id,payment_id,booking_id,amount,reason,status) VALUES(?,?,?,?,?,?,?)",
                ticketId,userId,paymentId,bookingId,amount,reason,"Requested");
        Integer refundId = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Integer.class);
        jdbc.update("INSERT INTO audit_logs(user_email,role_name,action_name,entity_type,entity_id,details,ip_address) VALUES(?,?,?,?,?,?,?)",
                auth.getName(),role(auth),"REFUND_REQUEST","TICKET",ticketId,"Ticket cancellation requested for "+ticket.get("ticket_no"),request.getRemoteAddr());
        return Map.of("status","Requested","refundId",refundId,"message","Ticket cancellation and refund request submitted");
    }

    private BigDecimal money(Object value) {
        if (value == null) return BigDecimal.ZERO;
        return new BigDecimal(String.valueOf(value)).setScale(2, RoundingMode.HALF_UP);
    }

    private String sanitizeTicketType(Object value) {
        String type = String.valueOf(value == null ? "General" : value).trim();
        return switch (type.toLowerCase()) {
            case "vip" -> "VIP";
            case "vvip" -> "VVIP";
            case "student" -> "Student";
            case "group" -> "Group";
            default -> "General";
        };
    }

    private Map<String, BigDecimal> categoryPrices(BigDecimal basePrice) {
        Map<String, BigDecimal> prices = new LinkedHashMap<>();
        for (String type : List.of("General", "VIP", "VVIP", "Student", "Group")) {
            prices.put(type, categoryPrice(basePrice, type));
        }
        return prices;
    }

    private BigDecimal categoryPrice(BigDecimal basePrice, String ticketType) {
        BigDecimal multiplier = switch (sanitizeTicketType(ticketType).toLowerCase()) {
            case "vip" -> new BigDecimal("1.50");
            case "vvip" -> new BigDecimal("2.00");
            case "student" -> new BigDecimal("0.70");
            case "group" -> new BigDecimal("0.90");
            default -> BigDecimal.ONE;
        };
        return basePrice.multiply(multiplier).setScale(2, RoundingMode.HALF_UP);
    }
}
