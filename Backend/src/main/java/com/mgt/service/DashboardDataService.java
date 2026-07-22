package com.mgt.service;

import com.mgt.model.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class DashboardDataService {

    private final JdbcTemplate jdbc;

    // ── Row mappers ──────────────────────────────────────────────────────────

    private final RowMapper<AppEvent> eventMapper = (rs, rowNum) -> new AppEvent(
            rs.getInt("id"),
            rs.getString("name"),
            rs.getString("event_date"),
            rs.getString("location"),
            rs.getString("category"),
            rs.getInt("capacity"),
            rs.getDouble("price"),
            rs.getString("status"),
            (Integer) rs.getObject("organizer_id"),
            rs.getString("approval_status"),
            rs.getString("rejection_reason")
    );

    private final RowMapper<AppUser> userMapper = (rs, rowNum) -> new AppUser(
            rs.getInt("id"),
            rs.getString("name"),
            rs.getString("email"),
            rs.getString("phone"),
            rs.getString("role"),
            rs.getString("status"),
            rs.getString("join_date"),
            rs.getString("profile_image")
    );

    private final RowMapper<Booking> bookingMapper = (rs, rowNum) -> new Booking(
            rs.getInt("id"),
            rs.getString("user_name"),
            rs.getString("event_name"),
            rs.getString("booking_date"),
            rs.getInt("seats"),
            rs.getDouble("total"),
            rs.getString("status")
    );

    private final RowMapper<Vendor> vendorMapper = (rs, rowNum) -> new Vendor(
            rs.getInt("id"),
            rs.getString("name"),
            rs.getString("service"),
            rs.getString("contact"),
            rs.getDouble("rating"),
            rs.getString("status"),
            rs.getString("city"),
            rs.getInt("events")
    );

    private final RowMapper<Payment> paymentMapper = (rs, rowNum) -> new Payment(
            rs.getInt("id"),
            rs.getString("user_name"),
            rs.getString("event_name"),
            rs.getDouble("amount"),
            rs.getString("method"),
            rs.getString("payment_date"),
            normalizePaymentStatus(rs.getString("status"))
    );

    private final RowMapper<Review> reviewMapper = (rs, rowNum) -> new Review(
            rs.getInt("id"),
            rs.getString("user_name"),
            rs.getString("event_name"),
            rs.getInt("rating"),
            rs.getString("comment_text"),
            rs.getString("review_date"),
            rs.getString("avatar")
    );

    private final RowMapper<SystemSettings> settingsMapper = (rs, rowNum) -> new SystemSettings(
            rs.getString("site_name"),
            rs.getString("support_email"),
            rs.getString("support_phone"),
            rs.getBoolean("booking_enabled"),
            rs.getBoolean("payment_enabled"),
            rs.getBoolean("review_enabled"),
            rs.getBoolean("auto_confirm_bookings"),
            rs.getString("currency"),
            rs.getDouble("platform_fee_percent"),
            rs.getInt("cancellation_window_hours")
    );

    public DashboardDataService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // ── EVENTS ───────────────────────────────────────────────────────────────

    /**
     * Paginated + filterable event list.
     *
     * @param search   partial match on name or location (nullable)
     * @param category exact match (nullable)
     * @param status   exact match (nullable)
     * @param sort     column name: name | event_date | price | capacity (default: id)
     * @param dir      ASC | DESC (default: ASC)
     * @param page     0-based page index
     * @param size     page size (1–100)
     */
    public PagedResult<AppEvent> getEvents(
            String search, String category, String status,
            String sort, String dir, int page, int size) {

        List<Object> params = new ArrayList<>();
        StringBuilder where = new StringBuilder(" WHERE 1=1");

        if (StringUtils.hasText(search)) {
            where.append(" AND (LOWER(name) LIKE ? OR LOWER(location) LIKE ?)");
            String like = "%" + search.toLowerCase() + "%";
            params.add(like);
            params.add(like);
        }
        if (StringUtils.hasText(category)) {
            where.append(" AND category = ?");
            params.add(category);
        }
        if (StringUtils.hasText(status)) {
            where.append(" AND status = ?");
            params.add(status);
        }

        String orderBy = " ORDER BY " + safeEventSort(sort) + " " + safeDir(dir);
        String limit = " LIMIT ? OFFSET ?";

        long total = count("events", where.toString(), params);
        params.add(size);
        params.add(page * size);

        List<AppEvent> content = jdbc.query(
                "SELECT * FROM events" + where + orderBy + limit,
                eventMapper, params.toArray()
        );
        return PagedResult.of(content, page, size, total);
    }

    /** Non-paginated (used by dashboard). */
    public List<AppEvent> getEvents() {
        return jdbc.query("SELECT * FROM events ORDER BY id", eventMapper);
    }

    public AppEvent getEvent(Integer id) {
        List<AppEvent> events = jdbc.query("SELECT * FROM events WHERE id=?", eventMapper, id);
        if (events.isEmpty()) throw new NoSuchElementException("Event not found: " + id);
        return events.get(0);
    }

    public boolean canViewEvent(Integer eventId, String role, String email) {
        if ("ADMIN".equalsIgnoreCase(role)) return true;
        if ("ORGANIZER".equalsIgnoreCase(role)) return canManageEvent(eventId, role, email);
        try {
            Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM events WHERE id=? AND UPPER(COALESCE(approval_status,'APPROVED'))='APPROVED' AND UPPER(status)<>'CANCELLED'",
                Integer.class, eventId);
            return count != null && count > 0;
        } catch (Exception ex) {
            Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM events WHERE id=? AND UPPER(status)<>'CANCELLED'", Integer.class, eventId);
            return count != null && count > 0;
        }
    }

    public AppEvent addEvent(AppEvent event, String role, String email) {
        AppUser actor = getUserByEmail(email);
        boolean admin = "ADMIN".equalsIgnoreCase(role);
        Integer organizerId = admin && event.organizerId() != null ? event.organizerId() : actor.id();
        String approval = admin ? normalizeApproval(event.approvalStatus(), "Approved") : "Draft";
        KeyHolder kh = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                    "INSERT INTO events (name,event_date,location,category,capacity,price,status,organizer_id,approval_status,rejection_reason) VALUES (?,?,?,?,?,?,?,?,?,NULL)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, event.name());
            ps.setString(2, event.date());
            ps.setString(3, event.location());
            ps.setString(4, event.category());
            ps.setInt(5, event.capacity());
            ps.setDouble(6, event.price());
            ps.setString(7, event.status());
            ps.setObject(8, organizerId);
            ps.setString(9, approval);
            return ps;
        }, kh);
        return getEvent(generatedId(kh));
    }

    public AppEvent updateEvent(Integer id, AppEvent event, String role) {
        boolean admin = "ADMIN".equalsIgnoreCase(role);
        int n;
        if (admin) {
            n = jdbc.update(
                    "UPDATE events SET name=?,event_date=?,location=?,category=?,capacity=?,price=?,status=? WHERE id=?",
                    event.name(), event.date(), event.location(), event.category(), event.capacity(), event.price(), event.status(), id);
        } else {
            n = jdbc.update(
                    "UPDATE events SET name=?,event_date=?,location=?,category=?,capacity=?,price=?,status=?,approval_status='Draft',rejection_reason=NULL WHERE id=?",
                    event.name(), event.date(), event.location(), event.category(), event.capacity(), event.price(), event.status(), id);
        }
        if (n == 0) throw new NoSuchElementException("Event not found: " + id);
        return getEvent(id);
    }

    public AppEvent submitEvent(Integer id, String email) {
        Integer uid = getUserByEmail(email).id();
        int n = jdbc.update("UPDATE events SET approval_status='Pending Review', rejection_reason=NULL WHERE id=? AND organizer_id=? AND UPPER(COALESCE(approval_status,'DRAFT')) IN ('DRAFT','REJECTED','CORRECTION REQUIRED')", id, uid);
        if (n == 0) throw new IllegalStateException("Only a draft, rejected, or correction-required event can be submitted.");
        return getEvent(id);
    }

    public AppEvent reviewEvent(Integer id, String action, String reason) {
        String normalized = switch (action == null ? "" : action.trim().toUpperCase()) {
            case "APPROVE", "APPROVED" -> "Approved";
            case "REJECT", "REJECTED" -> "Rejected";
            case "CORRECTION", "CORRECTION REQUIRED", "REQUEST CORRECTION" -> "Correction Required";
            default -> throw new IllegalArgumentException("Invalid approval action");
        };
        if (!"Approved".equals(normalized) && (reason == null || reason.isBlank())) {
            throw new IllegalArgumentException("A reason is required for rejection or correction request.");
        }
        int n = jdbc.update("UPDATE events SET approval_status=?, rejection_reason=? WHERE id=? AND UPPER(COALESCE(approval_status,'DRAFT'))='PENDING REVIEW'",
                normalized, "Approved".equals(normalized) ? null : reason.trim(), id);
        if (n == 0) throw new IllegalStateException("Only pending events can be reviewed.");
        return getEvent(id);
    }

    private String normalizeApproval(String value, String fallback) {
        if (value == null || value.isBlank()) return fallback;
        return switch (value.trim().toUpperCase()) {
            case "APPROVED" -> "Approved";
            case "PENDING", "PENDING REVIEW" -> "Pending Review";
            case "REJECTED" -> "Rejected";
            case "CORRECTION REQUIRED" -> "Correction Required";
            default -> "Draft";
        };
    }

    public void deleteEvent(Integer id) {
        if (jdbc.update("DELETE FROM events WHERE id=?", id) == 0)
            throw new NoSuchElementException("Event not found: " + id);
    }

    // ── USERS ────────────────────────────────────────────────────────────────

    /**
     * Paginated + filterable user list.
     *
     * @param search partial match on name or email (nullable)
     * @param role   exact match (nullable)
     * @param status exact match (nullable)
     */
    public PagedResult<AppUser> getUsers(
            String search, String role, String status,
            String sort, String dir, int page, int size) {

        List<Object> params = new ArrayList<>();
        StringBuilder where = new StringBuilder(" WHERE 1=1");

        if (StringUtils.hasText(search)) {
            where.append(" AND (LOWER(name) LIKE ? OR LOWER(email) LIKE ?)");
            String like = "%" + search.toLowerCase() + "%";
            params.add(like);
            params.add(like);
        }
        if (StringUtils.hasText(role)) {
            where.append(" AND role = ?");
            params.add(role);
        }
        if (StringUtils.hasText(status)) {
            where.append(" AND status = ?");
            params.add(status);
        }

        String orderBy = " ORDER BY " + safeUserSort(sort) + " " + safeDir(dir);
        String limit = " LIMIT ? OFFSET ?";

        long total = count("app_users", where.toString(), params);
        params.add(size);
        params.add(page * size);

        List<AppUser> content = jdbc.query(
                "SELECT * FROM app_users" + where + orderBy + limit,
                userMapper, params.toArray()
        );
        return PagedResult.of(content, page, size, total);
    }

    /** Non-paginated (used by dashboard). */
    public List<AppUser> getUsers() {
        return jdbc.query("SELECT * FROM app_users ORDER BY id", userMapper);
    }

    public AppUser addUser(AppUser user) {
        KeyHolder kh = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                    "INSERT INTO app_users (name, email, phone, role, status, join_date, password_hash) VALUES (?,?,?,?,?,?,?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, user.name());
            ps.setString(2, user.email());
            ps.setString(3, user.phone());
            ps.setString(4, user.role());
            ps.setString(5, user.status());
            ps.setString(6, user.joinDate());
            ps.setString(7, "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9");
            return ps;
        }, kh);
        return user.withId(generatedId(kh));
    }

    public AppUser updateUser(Integer id, AppUser user) {
        AppUser existing = getUser(id);
        AppUser updated = existing.withUpdated(
                user.name(),
                user.email(),
                user.phone(),
                user.role(),
                user.status()
        );
        int n = jdbc.update(
                "UPDATE app_users SET name=?, email=?, phone=?, role=?, status=? WHERE id=?",
                updated.name(), updated.email(), updated.phone(), updated.role(), updated.status(), id);
        if (n == 0) throw new NoSuchElementException("User not found: " + id);
        return updated;
    }

    public AppUser updateUserStatus(Integer id, String status) {
        if (jdbc.update("UPDATE app_users SET status=? WHERE id=?", status, id) == 0)
            throw new NoSuchElementException("User not found: " + id);
        return getUser(id);
    }

    public AppUser updateProfile(Integer id, AppUser user) {
        AppUser existing = getUser(id);
        String name = StringUtils.hasText(user.name()) ? user.name().trim() : existing.name();
        String email = StringUtils.hasText(user.email()) ? user.email().trim() : existing.email();
        String phone = StringUtils.hasText(user.phone()) ? user.phone().trim() : existing.phone();
        int n = jdbc.update("UPDATE app_users SET name=?, email=?, phone=? WHERE id=?",
                name, email, phone, id);
        if (n == 0) throw new NoSuchElementException("User not found: " + id);
        return getUser(id);
    }


    public void updateProfileImage(Integer id, String profileImage) {
        if (jdbc.update("UPDATE app_users SET profile_image=? WHERE id=?", profileImage, id) == 0)
            throw new NoSuchElementException("User not found: " + id);
    }

    public void deleteUser(Integer id) {
        if (jdbc.update("DELETE FROM app_users WHERE id=?", id) == 0)
            throw new NoSuchElementException("User not found: " + id);
    }

    // ── BOOKINGS ─────────────────────────────────────────────────────────────

    /**
     * Paginated + filterable booking list.
     *
     * @param search partial match on user_name or event_name (nullable)
     * @param status exact match (nullable)
     */
    public PagedResult<Booking> getBookings(
            String search, String status,
            String sort, String dir, int page, int size) {

        List<Object> params = new ArrayList<>();
        StringBuilder where = new StringBuilder(" WHERE 1=1");

        if (StringUtils.hasText(search)) {
            where.append(" AND (LOWER(user_name) LIKE ? OR LOWER(event_name) LIKE ?)");
            String like = "%" + search.toLowerCase() + "%";
            params.add(like);
            params.add(like);
        }
        if (StringUtils.hasText(status)) {
            where.append(" AND status = ?");
            params.add(status);
        }

        String orderBy = " ORDER BY " + safeBookingSort(sort) + " " + safeDir(dir);
        String limit = " LIMIT ? OFFSET ?";

        long total = count("bookings", where.toString(), params);
        params.add(size);
        params.add(page * size);

        List<Booking> content = jdbc.query(
                "SELECT * FROM bookings" + where + orderBy + limit,
                bookingMapper, params.toArray()
        );
        return PagedResult.of(content, page, size, total);
    }

    /** Non-paginated (used by dashboard). */
    public List<Booking> getBookings() {
        return jdbc.query("SELECT * FROM bookings ORDER BY id", bookingMapper);
    }

    public Booking addBooking(Booking booking, String email) {
        AppUser user = getUserByEmail(email);
        Integer eventId = null;
        try { eventId = jdbc.queryForObject("SELECT id FROM events WHERE name=? LIMIT 1", Integer.class, booking.eventName()); } catch (Exception ignored) {}
        final Integer resolvedEventId = eventId;
        KeyHolder kh = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                    "INSERT INTO bookings (user_name, event_name, booking_date, seats, total, status, user_id, event_id) VALUES (?,?,?,?,?,?,?,?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, user.name());
            ps.setString(2, booking.eventName());
            ps.setString(3, booking.date());
            ps.setInt(4, booking.seats());
            ps.setDouble(5, booking.total());
            ps.setString(6, booking.status());
            ps.setInt(7, user.id());
            if (resolvedEventId == null) ps.setNull(8, java.sql.Types.INTEGER); else ps.setInt(8, resolvedEventId);
            return ps;
        }, kh);
        return new Booking(generatedId(kh), user.name(), booking.eventName(), booking.date(), booking.seats(), booking.total(), booking.status());
    }

    public Booking updateBookingStatus(Integer id, String status) {
        if (jdbc.update("UPDATE bookings SET status=? WHERE id=?", status, id) == 0)
            throw new NoSuchElementException("Booking not found: " + id);
        return jdbc.queryForObject("SELECT * FROM bookings WHERE id=?", bookingMapper, id);
    }

    public void deleteBooking(Integer id) {
        if (jdbc.update("DELETE FROM bookings WHERE id=?", id) == 0)
            throw new NoSuchElementException("Booking not found: " + id);
    }

    // ── VENDORS ──────────────────────────────────────────────────────────────

    /**
     * Paginated + filterable vendor list.
     *
     * @param search  partial match on name or service (nullable)
     * @param city    exact match (nullable)
     * @param status  exact match (nullable)
     */
    public PagedResult<Vendor> getVendors(
            String search, String city, String status,
            String sort, String dir, int page, int size) {

        List<Object> params = new ArrayList<>();
        StringBuilder where = new StringBuilder(" WHERE 1=1");

        if (StringUtils.hasText(search)) {
            where.append(" AND (LOWER(name) LIKE ? OR LOWER(service) LIKE ?)");
            String like = "%" + search.toLowerCase() + "%";
            params.add(like);
            params.add(like);
        }
        if (StringUtils.hasText(city)) {
            where.append(" AND city = ?");
            params.add(city);
        }
        if (StringUtils.hasText(status)) {
            where.append(" AND status = ?");
            params.add(status);
        }

        String orderBy = " ORDER BY " + safeVendorSort(sort) + " " + safeDir(dir);
        String limit = " LIMIT ? OFFSET ?";

        long total = count("vendors", where.toString(), params);
        params.add(size);
        params.add(page * size);

        List<Vendor> content = jdbc.query(
                "SELECT * FROM vendors" + where + orderBy + limit,
                vendorMapper, params.toArray()
        );
        return PagedResult.of(content, page, size, total);
    }

    /** Non-paginated. */
    public List<Vendor> getVendors() {
        return jdbc.query("SELECT * FROM vendors ORDER BY id", vendorMapper);
    }

    public Vendor addVendor(Vendor vendor) {
        KeyHolder kh = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                    "INSERT INTO vendors (name, service, contact, rating, status, city, events) VALUES (?,?,?,?,?,?,?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, vendor.name());
            ps.setString(2, vendor.service());
            ps.setString(3, vendor.contact());
            ps.setDouble(4, vendor.rating());
            ps.setString(5, vendor.status());
            ps.setString(6, vendor.city());
            ps.setInt(7, vendor.events());
            return ps;
        }, kh);
        return vendor.withId(generatedId(kh));
    }

    public Vendor updateVendor(Integer id, Vendor vendor) {
        int n = jdbc.update(
                "UPDATE vendors SET name=?, service=?, contact=?, rating=?, status=?, city=?, events=? WHERE id=?",
                vendor.name(), vendor.service(), vendor.contact(), vendor.rating(),
                vendor.status(), vendor.city(), vendor.events(), id);
        if (n == 0) throw new NoSuchElementException("Vendor not found: " + id);
        return vendor.withId(id);
    }

    public Vendor updateVendorStatus(Integer id, String status) {
        if (jdbc.update("UPDATE vendors SET status=? WHERE id=?", status, id) == 0)
            throw new NoSuchElementException("Vendor not found: " + id);
        return getVendor(id);
    }

    public void deleteVendor(Integer id) {
        if (jdbc.update("DELETE FROM vendors WHERE id=?", id) == 0)
            throw new NoSuchElementException("Vendor not found: " + id);
    }

    // ── PAYMENTS & REVIEWS (read-only, no pagination needed for now) ─────────

    public List<Payment> getPayments() {
        return jdbc.query("SELECT * FROM payments ORDER BY id", paymentMapper);
    }

    public List<Payment> getPaymentsForRole(String role, String email) {
        AppUser user = getUserByEmail(email);
        if ("ADMIN".equalsIgnoreCase(role)) return getPayments();
        if ("ORGANIZER".equalsIgnoreCase(role)) {
            return jdbc.query("""
                    SELECT p.*
                    FROM payments p
                    WHERE p.event_id IN (SELECT id FROM events WHERE organizer_id=?)
                       OR p.event_name IN (SELECT name FROM events WHERE organizer_id=?)
                    ORDER BY p.id
                    """, paymentMapper, user.id(), user.id());
        }
        return jdbc.query("SELECT * FROM payments WHERE user_id=? ORDER BY id", paymentMapper, user.id());
    }

    public List<Review> getReviews() {
        return jdbc.query("SELECT * FROM reviews ORDER BY id", reviewMapper);
    }

    // ── SETTINGS ─────────────────────────────────────────────────────────────

    public SystemSettings getSettings() {
        return jdbc.queryForObject("SELECT * FROM system_settings WHERE id=1", settingsMapper);
    }

    public SystemSettings updateSettings(SystemSettings settings) {
        jdbc.update("""
                UPDATE system_settings
                SET site_name=?, support_email=?, support_phone=?, booking_enabled=?, payment_enabled=?,
                    review_enabled=?, auto_confirm_bookings=?, currency=?, platform_fee_percent=?, cancellation_window_hours=?
                WHERE id=1
                """,
                settings.siteName(), settings.supportEmail(), settings.supportPhone(),
                settings.bookingEnabled(), settings.paymentEnabled(), settings.reviewEnabled(),
                settings.autoConfirmBookings(), settings.currency(),
                settings.platformFeePercent(), settings.cancellationWindowHours());
        return settings;
    }

    // ── DASHBOARD ────────────────────────────────────────────────────────────

    public DashboardStats getStats() {
        Integer totalUsers  = jdbc.queryForObject("SELECT COUNT(*) FROM app_users", Integer.class);
        Integer totalEvents = jdbc.queryForObject("SELECT COUNT(*) FROM events", Integer.class);
        Integer totalBookings = jdbc.queryForObject("SELECT COUNT(*) FROM bookings", Integer.class);
        Double  revenue = jdbc.queryForObject(
                "SELECT COALESCE(SUM(total),0) FROM bookings WHERE status='Confirmed'", Double.class);
        return new DashboardStats(
                totalUsers   == null ? 0 : totalUsers,
                totalEvents  == null ? 0 : totalEvents,
                totalBookings == null ? 0 : totalBookings,
                revenue      == null ? 0 : revenue);
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private long count(String table, String where, List<Object> params) {
        // params does NOT include LIMIT/OFFSET yet
        Long n = jdbc.queryForObject(
                "SELECT COUNT(*) FROM " + table + where,
                Long.class,
                params.toArray()
        );
        return n == null ? 0 : n;
    }

    private String safeDir(String dir) {
        return "DESC".equalsIgnoreCase(dir) ? "DESC" : "ASC";
    }

    private String safeEventSort(String sort) {
        return switch (sort == null ? "" : sort) {
            case "name"       -> "name";
            case "event_date", "date" -> "event_date";
            case "price"      -> "price";
            case "capacity"   -> "capacity";
            case "status"     -> "status";
            default           -> "id";
        };
    }

    private String safeUserSort(String sort) {
        return switch (sort == null ? "" : sort) {
            case "name"      -> "name";
            case "email"     -> "email";
            case "role"      -> "role";
            case "status"    -> "status";
            case "join_date", "joinDate" -> "join_date";
            default          -> "id";
        };
    }

    private String safeBookingSort(String sort) {
        return switch (sort == null ? "" : sort) {
            case "user_name", "userName"  -> "user_name";
            case "event_name", "eventName" -> "event_name";
            case "booking_date", "date"   -> "booking_date";
            case "total"   -> "total";
            case "status"  -> "status";
            default        -> "id";
        };
    }

    private String safeVendorSort(String sort) {
        return switch (sort == null ? "" : sort) {
            case "name"    -> "name";
            case "service" -> "service";
            case "rating"  -> "rating";
            case "city"    -> "city";
            case "status"  -> "status";
            default        -> "id";
        };
    }

    private String normalizePaymentStatus(String status) {
        if (status == null) return "Pending";
        return switch (status.trim().toUpperCase()) {
            case "SUCCESS", "SUCCESSFUL" -> "Success";
            case "REFUND REQUESTED", "REFUND_REQUESTED" -> "Refund Requested";
            case "REFUNDED" -> "Refunded";
            case "FAILED" -> "Failed";
            default -> status;
        };
    }

    public AppUser getUserByEmail(String email) {
        List<AppUser> users = jdbc.query("SELECT * FROM app_users WHERE LOWER(email)=LOWER(?)", userMapper, email);
        if (users.isEmpty()) throw new NoSuchElementException("User not found: " + email);
        return users.get(0);
    }

    public PagedResult<AppEvent> getEventsForRole(String role, String email, String search, String category, String status,
                                                     String approvalStatus, String sort, String dir, int page, int size) {
        AppUser user = getUserByEmail(email);
        List<Object> params = new ArrayList<>();
        StringBuilder where = new StringBuilder(" WHERE 1=1");
        if ("ORGANIZER".equalsIgnoreCase(role)) { where.append(" AND organizer_id=?"); params.add(user.id()); }
        else if ("ATTENDEE".equalsIgnoreCase(role)) { where.append(" AND UPPER(COALESCE(approval_status,'DRAFT'))='APPROVED' AND UPPER(status)<>'CANCELLED'"); }
        if (StringUtils.hasText(search)) { where.append(" AND (LOWER(name) LIKE ? OR LOWER(location) LIKE ?)"); String like="%"+search.toLowerCase()+"%"; params.add(like); params.add(like); }
        if (StringUtils.hasText(category)) { where.append(" AND category=?"); params.add(category); }
        if (StringUtils.hasText(status)) { where.append(" AND status=?"); params.add(status); }
        if (StringUtils.hasText(approvalStatus) && !"ATTENDEE".equalsIgnoreCase(role)) { where.append(" AND approval_status=?"); params.add(approvalStatus); }
        long total=count("events",where.toString(),params);
        params.add(size); params.add(page*size);
        List<AppEvent> content=jdbc.query("SELECT * FROM events"+where+" ORDER BY "+safeEventSort(sort)+" "+safeDir(dir)+" LIMIT ? OFFSET ?",eventMapper,params.toArray());
        return PagedResult.of(content,page,size,total);
    }

    public List<AppEvent> getVisibleEvents(String role, String email) {
        if ("ADMIN".equalsIgnoreCase(role)) return getEvents();
        if ("ORGANIZER".equalsIgnoreCase(role)) {
            Integer uid = getUserByEmail(email).id();
            return jdbc.query("SELECT * FROM events WHERE organizer_id=? ORDER BY id", eventMapper, uid);
        }
        try {
            return jdbc.query("SELECT * FROM events WHERE UPPER(COALESCE(approval_status,'APPROVED'))='APPROVED' AND UPPER(status) <> 'CANCELLED' ORDER BY id", eventMapper);
        } catch (Exception ex) {
            return jdbc.query("SELECT * FROM events WHERE UPPER(status) <> 'CANCELLED' ORDER BY id", eventMapper);
        }
    }

    public PagedResult<Booking> getBookingsForRole(String role, String email, String search, String status, String sort, String dir, int page, int size) {
        AppUser user = getUserByEmail(email);
        List<Object> params = new ArrayList<>();
        StringBuilder where = new StringBuilder(" WHERE 1=1");
        if ("ATTENDEE".equalsIgnoreCase(role)) { where.append(" AND user_id=?"); params.add(user.id()); }
        else if ("ORGANIZER".equalsIgnoreCase(role)) { where.append(" AND event_id IN (SELECT id FROM events WHERE organizer_id=?)"); params.add(user.id()); }
        if (StringUtils.hasText(search)) { where.append(" AND (LOWER(user_name) LIKE ? OR LOWER(event_name) LIKE ?)"); String like="%"+search.toLowerCase()+"%"; params.add(like); params.add(like); }
        if (StringUtils.hasText(status)) { where.append(" AND status=?"); params.add(status); }
        long total = count("bookings", where.toString(), params);
        params.add(size); params.add(page*size);
        List<Booking> content=jdbc.query("SELECT * FROM bookings"+where+" ORDER BY "+safeBookingSort(sort)+" "+safeDir(dir)+" LIMIT ? OFFSET ?", bookingMapper, params.toArray());
        return PagedResult.of(content,page,size,total);
    }

    public List<Booking> getBookingsForRole(String role, String email) {
        AppUser user=getUserByEmail(email);
        if ("ADMIN".equalsIgnoreCase(role)) return getBookings();
        if ("ORGANIZER".equalsIgnoreCase(role)) return jdbc.query("SELECT * FROM bookings WHERE event_id IN (SELECT id FROM events WHERE organizer_id=?) ORDER BY id", bookingMapper, user.id());
        return jdbc.query("SELECT * FROM bookings WHERE user_id=? ORDER BY id", bookingMapper, user.id());
    }

    public DashboardStats getStatsForRole(String role, String email) {
        if ("ADMIN".equalsIgnoreCase(role)) return getStats();
        AppUser user=getUserByEmail(email);
        if ("ORGANIZER".equalsIgnoreCase(role)) {
            int events=jdbc.queryForObject("SELECT COUNT(*) FROM events WHERE organizer_id=?", Integer.class,user.id());
            int bookings=jdbc.queryForObject("SELECT COUNT(*) FROM bookings WHERE event_id IN (SELECT id FROM events WHERE organizer_id=?)", Integer.class,user.id());
            double revenue=jdbc.queryForObject("SELECT COALESCE(SUM(total),0) FROM bookings WHERE status='Confirmed' AND event_id IN (SELECT id FROM events WHERE organizer_id=?)", Double.class,user.id());
            return new DashboardStats(0,events,bookings,revenue);
        }
        int upcoming=jdbc.queryForObject("SELECT COUNT(*) FROM events WHERE UPPER(status) IN ('UPCOMING','ACTIVE')", Integer.class);
        int myBookings=jdbc.queryForObject("SELECT COUNT(*) FROM bookings WHERE user_id=?", Integer.class,user.id());
        int confirmed=jdbc.queryForObject("SELECT COUNT(*) FROM bookings WHERE user_id=? AND status='Confirmed'", Integer.class,user.id());
        int notifications=0; try { notifications=jdbc.queryForObject("SELECT COUNT(*) FROM user_notifications WHERE user_id=? AND is_read=FALSE",Integer.class,user.id()); } catch(Exception ignored){}
        return new DashboardStats(upcoming,myBookings,confirmed,notifications);
    }

    public boolean canManageEvent(Integer eventId, String role, String email) {
        if ("ADMIN".equalsIgnoreCase(role)) return true;
        if (!"ORGANIZER".equalsIgnoreCase(role)) return false;
        Integer uid=getUserByEmail(email).id();
        Integer count=jdbc.queryForObject("SELECT COUNT(*) FROM events WHERE id=? AND organizer_id=?",Integer.class,eventId,uid);
        return count!=null && count>0;
    }

    public boolean canManageBooking(Integer bookingId, String role, String email) {
        AppUser u=getUserByEmail(email);
        if ("ADMIN".equalsIgnoreCase(role)) return true;
        if ("ORGANIZER".equalsIgnoreCase(role)) {
            Integer c=jdbc.queryForObject("SELECT COUNT(*) FROM bookings b JOIN events e ON e.id=b.event_id WHERE b.id=? AND e.organizer_id=?",Integer.class,bookingId,u.id()); return c!=null&&c>0;
        }
        Integer c=jdbc.queryForObject("SELECT COUNT(*) FROM bookings WHERE id=? AND user_id=?",Integer.class,bookingId,u.id()); return c!=null&&c>0;
    }

    private AppUser getUser(Integer id) {
        List<AppUser> users = jdbc.query("SELECT * FROM app_users WHERE id=?", userMapper, id);
        if (users.isEmpty()) throw new NoSuchElementException("User not found: " + id);
        return users.get(0);
    }

    private Vendor getVendor(Integer id) {
        List<Vendor> vendors = jdbc.query("SELECT * FROM vendors WHERE id=?", vendorMapper, id);
        if (vendors.isEmpty()) throw new NoSuchElementException("Vendor not found: " + id);
        return vendors.get(0);
    }

    private Integer generatedId(KeyHolder kh) {
        Number key = kh.getKey();
        if (key == null) throw new IllegalStateException("Could not read generated id");
        return key.intValue();
    }
}
