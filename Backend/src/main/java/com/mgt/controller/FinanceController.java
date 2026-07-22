package com.mgt.controller;

import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/finance")
public class FinanceController {
    private final JdbcTemplate jdbc;

    public FinanceController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/summary")
    public Map<String, Object> summary(org.springframework.security.core.Authentication auth) {
        BigDecimal gross = sumCapturedPayments(auth);
        BigDecimal refunded = sumRefunded(auth);
        BigDecimal pendingRefunds = sumPendingRefunds(auth);
        BigDecimal commissionRate = commissionRate();
        BigDecimal netSales = gross.subtract(refunded).subtract(pendingRefunds).max(BigDecimal.ZERO);
        BigDecimal commission = netSales
                .multiply(commissionRate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal payable = netSales.subtract(commission).subtract(sumWithdrawals(auth, true)).max(BigDecimal.ZERO);
        return Map.of(
                "gross", gross,
                "refunded", refunded,
                "pendingRefunds", pendingRefunds,
                "commissionRate", commissionRate,
                "commission", commission,
                "withdrawnOrPending", sumWithdrawals(auth, true),
                "availableToWithdraw", payable
        );
    }

    @GetMapping("/refunds")
    public List<Map<String, Object>> refunds(org.springframework.security.core.Authentication auth) {
        if (isAdmin(auth)) {
            return jdbc.queryForList("""
                    SELECT r.*,t.ticket_no,e.name event_name,u.name user_name,p.transaction_id,p.method payment_method,p.refund_reference
                    FROM refunds r
                    LEFT JOIN tickets t ON t.id=r.ticket_id
                    LEFT JOIN events e ON e.id=t.event_id
                    LEFT JOIN app_users u ON u.id=r.user_id
                    LEFT JOIN payments p ON p.id=r.payment_id
                    ORDER BY r.id DESC
                    """);
        }
        return jdbc.queryForList("""
                SELECT r.*,t.ticket_no,e.name event_name,u.name user_name,p.transaction_id,p.method payment_method,p.refund_reference
                FROM refunds r
                JOIN tickets t ON t.id=r.ticket_id
                JOIN events e ON e.id=t.event_id
                LEFT JOIN app_users u ON u.id=r.user_id
                LEFT JOIN payments p ON p.id=r.payment_id
                WHERE e.organizer_id=?
                ORDER BY r.id DESC
                """, uid(auth));
    }

    @PatchMapping("/refunds/{id}/status")
    @Transactional
    public Map<String, Object> updateRefund(@PathVariable int id, @RequestBody Map<String, Object> body,
                                            org.springframework.security.core.Authentication auth,
                                            HttpServletRequest request) {
        if (!isAdmin(auth)) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        String action = String.valueOf(body.getOrDefault("action", "")).trim().toUpperCase();
        String note = String.valueOf(body.getOrDefault("note", "")).trim();
        List<Map<String, Object>> rows = jdbc.queryForList("SELECT * FROM refunds WHERE id=? AND status='Requested'", id);
        if (rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Open refund request not found");
        Map<String, Object> refund = rows.get(0);
        int ticketId = ((Number) refund.get("ticket_id")).intValue();
        Object paymentId = refund.get("payment_id");
        Object bookingId = refund.get("booking_id");
        BigDecimal amount = money(refund.get("amount"));

        if ("APPROVE".equals(action) || "APPROVED".equals(action) || "REFUND".equals(action)) {
            Map<String, String> gateway = processOnlineRefund(paymentId, amount);
            jdbc.update("UPDATE refunds SET status='Refunded', action_by=?, admin_note=?, refund_method=?, refund_reference=?, processed_at=? WHERE id=?",
                    auth.getName(), note, gateway.get("method"), gateway.get("reference"), LocalDateTime.now(), id);
            jdbc.update("UPDATE tickets SET status='CANCELLED' WHERE id=?", ticketId);
            if (bookingId != null) jdbc.update("UPDATE bookings SET status='Cancelled' WHERE id=?", bookingId);
            if (paymentId != null) {
                jdbc.update("UPDATE payments SET status='Refunded', refund_status='Refunded', refunded_amount=?, refund_method=?, refund_reference=?, refund_processed_at=? WHERE id=?",
                        amount, gateway.get("method"), gateway.get("reference"), LocalDateTime.now(), paymentId);
            }
        } else if ("REJECT".equals(action) || "REJECTED".equals(action)) {
            jdbc.update("UPDATE refunds SET status='Rejected', action_by=?, admin_note=?, processed_at=? WHERE id=?",
                    auth.getName(), note, LocalDateTime.now(), id);
            jdbc.update("UPDATE tickets SET status='VALID' WHERE id=?", ticketId);
            if (bookingId != null) jdbc.update("UPDATE bookings SET status='Confirmed' WHERE id=?", bookingId);
            if (paymentId != null) jdbc.update("UPDATE payments SET status='Success', refund_status='Rejected' WHERE id=?", paymentId);
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid refund action");
        }
        audit(auth, request, "REFUND_" + action, "REFUND", id, "Refund " + action.toLowerCase());
        return Map.of("status", action, "id", id);
    }

    @GetMapping("/withdrawals")
    public List<Map<String, Object>> withdrawals(org.springframework.security.core.Authentication auth) {
        if (isAdmin(auth)) {
            return jdbc.queryForList("""
                    SELECT w.*,u.name organizer_name,u.email organizer_email
                    FROM organizer_withdrawals w
                    LEFT JOIN app_users u ON u.id=w.organizer_id
                    ORDER BY w.id DESC
                    """);
        }
        return jdbc.queryForList("SELECT * FROM organizer_withdrawals WHERE organizer_id=? ORDER BY id DESC", uid(auth));
    }

    @PostMapping("/withdrawals")
    @Transactional
    public Map<String, Object> requestWithdrawal(@RequestBody Map<String, Object> body,
                                                 org.springframework.security.core.Authentication auth,
                                                 HttpServletRequest request) {
        if (!isOrganizer(auth)) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        BigDecimal amount = money(body.get("amount"));
        if (amount.signum() <= 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Withdrawal amount must be positive");
        BigDecimal available = money(summary(auth).get("availableToWithdraw"));
        if (amount.compareTo(available) > 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Amount exceeds available balance");
        String method = String.valueOf(body.getOrDefault("method", "Bank Transfer")).trim();
        String account = String.valueOf(body.getOrDefault("accountNo", "")).trim();
        if (account.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Account number is required");
        jdbc.update("INSERT INTO organizer_withdrawals(organizer_id,amount,method,account_no,status) VALUES(?,?,?,?,?)",
                uid(auth), amount, method, account, "Pending");
        Integer id = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Integer.class);
        audit(auth, request, "WITHDRAW_REQUEST", "WITHDRAWAL", id, "Organizer withdrawal requested");
        return Map.of("id", id, "status", "Pending", "amount", amount);
    }

    @PatchMapping("/withdrawals/{id}/status")
    @Transactional
    public Map<String, Object> updateWithdrawal(@PathVariable int id, @RequestBody Map<String, Object> body,
                                                org.springframework.security.core.Authentication auth,
                                                HttpServletRequest request) {
        if (!isAdmin(auth)) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        String status = normalizeWithdrawalStatus(String.valueOf(body.getOrDefault("status", "Approved")));
        String note = String.valueOf(body.getOrDefault("note", "")).trim();
        int updated = jdbc.update("UPDATE organizer_withdrawals SET status=?, admin_note=?, processed_at=? WHERE id=? AND status='Pending'",
                status, note, LocalDateTime.now(), id);
        if (updated == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Pending withdrawal not found");
        if ("Paid".equals(status)) jdbc.update("UPDATE payments SET withdrawal_id=? WHERE event_id IN (SELECT id FROM events WHERE organizer_id=(SELECT organizer_id FROM organizer_withdrawals WHERE id=?)) AND status='Success' AND withdrawal_id IS NULL", id, id);
        audit(auth, request, "WITHDRAW_" + status.toUpperCase(), "WITHDRAWAL", id, "Withdrawal marked " + status);
        return Map.of("id", id, "status", status);
    }

    private BigDecimal sumCapturedPayments(org.springframework.security.core.Authentication auth) {
        if (isAdmin(auth)) {
            return money(jdbc.queryForObject("SELECT COALESCE(SUM(amount),0) FROM payments WHERE UPPER(status) IN ('SUCCESS','SUCCESSFUL','REFUND REQUESTED','REFUNDED')", Object.class));
        }
        return money(jdbc.queryForObject("SELECT COALESCE(SUM(amount),0) FROM payments WHERE UPPER(status) IN ('SUCCESS','SUCCESSFUL','REFUND REQUESTED','REFUNDED') AND event_id IN (SELECT id FROM events WHERE organizer_id=?)", Object.class, uid(auth)));
    }

    private BigDecimal sumRefunded(org.springframework.security.core.Authentication auth) {
        if (isAdmin(auth)) return money(jdbc.queryForObject("SELECT COALESCE(SUM(refunded_amount),0) FROM payments", Object.class));
        return money(jdbc.queryForObject("SELECT COALESCE(SUM(refunded_amount),0) FROM payments WHERE event_id IN (SELECT id FROM events WHERE organizer_id=?)", Object.class, uid(auth)));
    }

    private BigDecimal sumPendingRefunds(org.springframework.security.core.Authentication auth) {
        if (isAdmin(auth)) return money(jdbc.queryForObject("SELECT COALESCE(SUM(refundable_amount),0) FROM payments WHERE refund_status='Requested'", Object.class));
        return money(jdbc.queryForObject("SELECT COALESCE(SUM(refundable_amount),0) FROM payments WHERE refund_status='Requested' AND event_id IN (SELECT id FROM events WHERE organizer_id=?)", Object.class, uid(auth)));
    }

    private BigDecimal sumWithdrawals(org.springframework.security.core.Authentication auth, boolean includePending) {
        String statuses = includePending ? "('Pending','Approved','Paid')" : "('Paid')";
        if (isAdmin(auth)) return money(jdbc.queryForObject("SELECT COALESCE(SUM(amount),0) FROM organizer_withdrawals WHERE status IN " + statuses, Object.class));
        return money(jdbc.queryForObject("SELECT COALESCE(SUM(amount),0) FROM organizer_withdrawals WHERE organizer_id=? AND status IN " + statuses, Object.class, uid(auth)));
    }

    private BigDecimal commissionRate() {
        try {
            return money(jdbc.queryForObject("SELECT platform_fee_percent FROM system_settings WHERE id=1", Object.class));
        } catch (Exception ignored) {
            return BigDecimal.ZERO;
        }
    }

    private Map<String, String> processOnlineRefund(Object paymentId, BigDecimal amount) {
        if (paymentId == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Payment not found for refund");
        List<Map<String, Object>> rows = jdbc.queryForList("SELECT method,transaction_id,gateway_reference FROM payments WHERE id=?", paymentId);
        if (rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found");
        Map<String, Object> payment = rows.get(0);
        String originalMethod = String.valueOf(payment.getOrDefault("method", "Online Gateway"));
        String lowerMethod = originalMethod.toLowerCase();
        String method;
        if (lowerMethod.contains("bkash")) method = "bKash Online Refund";
        else if (lowerMethod.contains("nagad")) method = "Nagad Online Refund";
        else if (lowerMethod.contains("card") || lowerMethod.contains("visa") || lowerMethod.contains("master")) method = "Card Gateway Refund";
        else if (lowerMethod.contains("cash")) method = "Manual/Cash Refund";
        else method = originalMethod + " Refund";
        if ("Manual/Cash Refund".equals(method)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cash/manual payments cannot be refunded online");
        }
        String reference = "RFD-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        jdbc.update("INSERT INTO audit_logs(user_email,role_name,action_name,entity_type,entity_id,details,ip_address) VALUES(?,?,?,?,?,?,?)",
                "system", "Gateway", "ONLINE_REFUND_CAPTURED", "PAYMENT", String.valueOf(paymentId),
                method + " " + amount + " reference " + reference, "gateway");
        return Map.of("method", method, "reference", reference);
    }

    private String normalizeWithdrawalStatus(String status) {
        return switch (status == null ? "" : status.trim().toUpperCase()) {
            case "APPROVE", "APPROVED" -> "Approved";
            case "PAID", "PAY" -> "Paid";
            case "REJECT", "REJECTED" -> "Rejected";
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid withdrawal status");
        };
    }

    private boolean isAdmin(org.springframework.security.core.Authentication auth) {
        return "Admin".equalsIgnoreCase(role(auth));
    }

    private boolean isOrganizer(org.springframework.security.core.Authentication auth) {
        return "Organizer".equalsIgnoreCase(role(auth));
    }

    private int uid(org.springframework.security.core.Authentication auth) {
        Object d = auth.getDetails();
        if (d instanceof Claims c && c.get("uid") instanceof Number n) return n.intValue();
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }

    private String role(org.springframework.security.core.Authentication auth) {
        Object d = auth.getDetails();
        return d instanceof Claims c ? String.valueOf(c.get("role")) : "";
    }

    private BigDecimal money(Object value) {
        if (value == null) return BigDecimal.ZERO;
        return new BigDecimal(String.valueOf(value)).setScale(2, RoundingMode.HALF_UP);
    }

    private void audit(org.springframework.security.core.Authentication auth, HttpServletRequest request, String action, String entity, Object id, String details) {
        jdbc.update("INSERT INTO audit_logs(user_email,role_name,action_name,entity_type,entity_id,details,ip_address) VALUES(?,?,?,?,?,?,?)",
                auth.getName(), role(auth), action, entity, String.valueOf(id), details, request.getRemoteAddr());
    }
}
