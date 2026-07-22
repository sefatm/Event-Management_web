package com.mgt.controller;

import com.mgt.model.*;
import com.mgt.service.DashboardDataService;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class DashboardApiController {

    private final DashboardDataService dataService;

    public DashboardApiController(DashboardDataService dataService) {
        this.dataService = dataService;
    }

    // ── Health ───────────────────────────────────────────────────────────────

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP", "app", "event-management-api");
    }

    // ── Dashboard ────────────────────────────────────────────────────────────

    @GetMapping("/dashboard/stats")
    public DashboardStats stats(Authentication auth) {
        return dataService.getStatsForRole(role(auth), auth.getName());
    }

    // ── Events ───────────────────────────────────────────────────────────────

    /**
     * GET /api/events                        → all events (no pagination, dashboard use)
     * GET /api/events?page=0&size=5          → paginated
     * GET /api/events?search=dhaka           → search by name / location
     * GET /api/events?category=Conference    → filter by category
     * GET /api/events?status=Upcoming        → filter by status
     * GET /api/events?sort=price&dir=DESC    → sort
     * All params are combinable.
     */
    @GetMapping("/events")
    public Object events(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String approvalStatus,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "ASC") String dir,
            @RequestParam(required = false) Integer page,
            @RequestParam(defaultValue = "10") int size, Authentication auth) {

        // If no pagination param → return plain list (backward-compatible)
        if (page == null && search == null && category == null && status == null && approvalStatus == null && sort == null) {
            return dataService.getVisibleEvents(role(auth), auth.getName());
        }
        int p = page == null ? 0 : page;
        return dataService.getEventsForRole(role(auth), auth.getName(), search, category, status, approvalStatus, sort, dir, p, clampSize(size));
    }

    @GetMapping("/events/{id}")
    public AppEvent eventById(@PathVariable Integer id, Authentication auth) {
        AppEvent event = dataService.getEvent(id);
        if (!dataService.canViewEvent(id, role(auth), auth.getName())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        return event;
    }

    @PostMapping("/events")
    public AppEvent addEvent(@RequestBody AppEvent event, Authentication auth) {
        if ("ATTENDEE".equals(role(auth))) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return dataService.addEvent(event, role(auth), auth.getName());
    }

    @PutMapping("/events/{id}")
    public AppEvent updateEvent(@PathVariable Integer id, @RequestBody AppEvent event, Authentication auth) {
        if (!dataService.canManageEvent(id, role(auth), auth.getName())) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return dataService.updateEvent(id, event, role(auth));
    }


    @PatchMapping("/events/{id}/submit")
    public AppEvent submitEvent(@PathVariable Integer id, Authentication auth) {
        if (!"ORGANIZER".equals(role(auth))) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        if (!dataService.canManageEvent(id, role(auth), auth.getName())) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return dataService.submitEvent(id, auth.getName());
    }

    @PatchMapping("/events/{id}/approval")
    public AppEvent reviewEvent(@PathVariable Integer id, @RequestBody Map<String, String> body, Authentication auth) {
        if (!"ADMIN".equals(role(auth))) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return dataService.reviewEvent(id, body.get("action"), body.get("reason"));
    }

    @DeleteMapping("/events/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Integer id, Authentication auth) {
        if (!dataService.canManageEvent(id, role(auth), auth.getName())) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        dataService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }

    // ── Users ────────────────────────────────────────────────────────────────

    /**
     * GET /api/users                          → all users (backward-compatible)
     * GET /api/users?page=0&size=10           → paginated
     * GET /api/users?search=rahim             → search name / email
     * GET /api/users?role=Organizer           → filter by role
     * GET /api/users?status=Active            → filter by status
     * GET /api/users?sort=joinDate&dir=DESC   → sort
     */
    @GetMapping("/users")
    public Object users(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "ASC") String dir,
            @RequestParam(required = false) Integer page,
            @RequestParam(defaultValue = "10") int size) {

        if (page == null && search == null && role == null && status == null && sort == null) {
            return dataService.getUsers();
        }
        int p = page == null ? 0 : page;
        return dataService.getUsers(search, role, status, sort, dir, p, clampSize(size));
    }

    @PostMapping("/users")
    public AppUser addUser(@RequestBody AppUser user) {
        return dataService.addUser(user);
    }

    @PutMapping("/users/{id}")
    public AppUser updateUser(@PathVariable Integer id, @RequestBody AppUser user) {
        return dataService.updateUser(id, user);
    }

    @PatchMapping("/users/{id}/status")
    public AppUser updateUserStatus(@PathVariable Integer id, @RequestBody Map<String, String> body) {
        return dataService.updateUserStatus(id, body.getOrDefault("status", "Active"));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Integer id) {
        dataService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    // ── Bookings ─────────────────────────────────────────────────────────────

    /**
     * GET /api/bookings                       → all bookings (backward-compatible)
     * GET /api/bookings?page=0&size=10        → paginated
     * GET /api/bookings?search=rahim          → search user / event name
     * GET /api/bookings?status=Confirmed      → filter by status
     * GET /api/bookings?sort=total&dir=DESC   → sort
     */
    @GetMapping("/bookings")
    public Object bookings(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "ASC") String dir,
            @RequestParam(required = false) Integer page,
            @RequestParam(defaultValue = "10") int size, Authentication auth) {

        if (page == null && search == null && status == null && sort == null) {
            return dataService.getBookingsForRole(role(auth), auth.getName());
        }
        int p = page == null ? 0 : page;
        return dataService.getBookingsForRole(role(auth), auth.getName(), search, status, sort, dir, p, clampSize(size));
    }

    @PostMapping("/bookings")
    public Booking addBooking(@RequestBody Booking booking, Authentication auth) {
        if (!"ATTENDEE".equals(role(auth))) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return dataService.addBooking(booking, auth.getName());
    }

    @PatchMapping("/bookings/{id}/status")
    public Booking updateBookingStatus(@PathVariable Integer id, @RequestBody Map<String, String> body, Authentication auth) {
        String r=role(auth);
        if ("ATTENDEE".equals(r)) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        if (!dataService.canManageBooking(id,r,auth.getName())) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return dataService.updateBookingStatus(id, body.getOrDefault("status", "Pending"));
    }

    @DeleteMapping("/bookings/{id}")
    public ResponseEntity<Void> deleteBooking(@PathVariable Integer id, Authentication auth) {
        if (!dataService.canManageBooking(id,role(auth),auth.getName())) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        dataService.deleteBooking(id);
        return ResponseEntity.noContent().build();
    }

    // ── Vendors ──────────────────────────────────────────────────────────────

    /**
     * GET /api/vendors                        → all vendors (backward-compatible)
     * GET /api/vendors?page=0&size=10         → paginated
     * GET /api/vendors?search=sound           → search name / service
     * GET /api/vendors?city=Dhaka             → filter by city
     * GET /api/vendors?status=Active          → filter by status
     * GET /api/vendors?sort=rating&dir=DESC   → sort
     */
    @GetMapping("/vendors")
    public Object vendors(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "ASC") String dir,
            @RequestParam(required = false) Integer page,
            @RequestParam(defaultValue = "10") int size) {

        if (page == null && search == null && city == null && status == null && sort == null) {
            return dataService.getVendors();
        }
        int p = page == null ? 0 : page;
        return dataService.getVendors(search, city, status, sort, dir, p, clampSize(size));
    }

    @PostMapping("/vendors")
    public Vendor addVendor(@RequestBody Vendor vendor) {
        return dataService.addVendor(vendor);
    }

    @PutMapping("/vendors/{id}")
    public Vendor updateVendor(@PathVariable Integer id, @RequestBody Vendor vendor) {
        return dataService.updateVendor(id, vendor);
    }

    @PatchMapping("/vendors/{id}/status")
    public Vendor updateVendorStatus(@PathVariable Integer id, @RequestBody Map<String, String> body) {
        return dataService.updateVendorStatus(id, body.getOrDefault("status", "Active"));
    }

    @DeleteMapping("/vendors/{id}")
    public ResponseEntity<Void> deleteVendor(@PathVariable Integer id) {
        dataService.deleteVendor(id);
        return ResponseEntity.noContent().build();
    }

    // ── Payments ─────────────────────────────────────────────────────────────

    @GetMapping("/payments")
    public List<Payment> payments(Authentication auth) {
        return dataService.getPaymentsForRole(role(auth), auth.getName());
    }

    // ── Reviews ──────────────────────────────────────────────────────────────

    @GetMapping("/reviews")
    public List<Review> reviews() {
        return dataService.getReviews();
    }

    // ── Settings ─────────────────────────────────────────────────────────────

    @GetMapping("/settings")
    public SystemSettings settings() {
        return dataService.getSettings();
    }

    @PutMapping("/settings")
    public SystemSettings updateSettings(@RequestBody SystemSettings settings) {
        return dataService.updateSettings(settings);
    }

    // ── Exception handler ────────────────────────────────────────────────────

    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<Map<String, String>> notFound(NoSuchElementException ex) {
        return ResponseEntity.status(404).body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(DuplicateKeyException.class)
    public ResponseEntity<Map<String, String>> duplicate(DuplicateKeyException ex) {
        return ResponseEntity.status(409).body(Map.of("error", "Duplicate value"));
    }

    @ExceptionHandler({IllegalArgumentException.class, IllegalStateException.class})
    public ResponseEntity<Map<String, String>> badRequest(RuntimeException ex) {
        return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage() == null ? "Invalid request" : ex.getMessage()));
    }

    // ── Util ─────────────────────────────────────────────────────────────────

    private String role(Authentication auth) {
        return auth.getAuthorities().stream().findFirst().map(a -> a.getAuthority().replace("ROLE_", "")).orElse("ATTENDEE");
    }

    private int clampSize(int size) {
        return Math.min(Math.max(size, 1), 100);
    }
}
