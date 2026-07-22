package com.mgt.service;

import com.mgt.model.*;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HexFormat;

@Service
public class AuthService {

    private final JdbcTemplate jdbc;
    private final MailService mailService;
    private final SecureRandom random = new SecureRandom();
    private final com.mgt.security.JwtService jwtService;

    public AuthService(JdbcTemplate jdbc, MailService mailService, com.mgt.security.JwtService jwtService) {
        this.jdbc = jdbc; this.mailService = mailService; this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest request) {
        String email = normalizeEmail(request.email());
        AppUser user = findUserByEmail(email);

        if (!"Active".equalsIgnoreCase(user.status())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is not active");
        }
        if (!hash(request.password()).equals(getPasswordHash(email))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        return AuthResponse.fromUser(user, jwtService.create(user.id(), user.email(), user.role()), jwtService.ttl());
    }

    public AuthResponse register(RegisterRequest request) {
        validateRegistration(request);

        String requestedRole = StringUtils.hasText(request.role()) ? request.role().trim() : "Attendee";
        String role = "Organizer".equalsIgnoreCase(requestedRole) ? "Organizer" : "Attendee";
        String status = "Organizer".equals(role) ? "Pending" : "Active";
        int updated = jdbc.update("""
                INSERT INTO app_users (name, email, phone, role, status, join_date, password_hash)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                request.name().trim(),
                normalizeEmail(request.email()),
                request.phone().trim(),
                role,
                status,
                LocalDate.now().toString(),
                hash(request.password()));
        if (updated == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Registration failed");
        }
        AppUser created = findUserByEmail(normalizeEmail(request.email()));
        try { mailService.send(created.email(), "Welcome to Smart Event Management",
                "Hello " + created.name() + ",\n\nYour account has been created. Role: " + created.role() + ". Status: " + created.status() + ".",
                "registration", created.id()); } catch (Exception ignored) { }
        return AuthResponse.fromUser(created, jwtService.create(created.id(), created.email(), created.role()), jwtService.ttl());
    }


    public void changePassword(Integer userId, ChangePasswordRequest request) {
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User id is required");
        }
        if (request == null || !StringUtils.hasText(request.currentPassword())
                || !StringUtils.hasText(request.newPassword())
                || !StringUtils.hasText(request.confirmPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password, new password and confirmation are required");
        }
        if (request.newPassword().length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password must be at least 6 characters");
        }
        if (!request.newPassword().equals(request.confirmPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password and confirmation do not match");
        }
        if (request.currentPassword().equals(request.newPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password must be different from the current password");
        }

        String storedHash;
        try {
            storedHash = jdbc.queryForObject("SELECT password_hash FROM app_users WHERE id=?", String.class, userId);
        } catch (EmptyResultDataAccessException ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        if (storedHash == null || !storedHash.equals(hash(request.currentPassword()))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Current password is incorrect");
        }
        jdbc.update("UPDATE app_users SET password_hash=? WHERE id=?", hash(request.newPassword()), userId);
    }

    public void sendForgotPasswordOtp(ForgotPasswordRequest request) {
        String email = normalizeEmail(request.email());
        findUserByEmail(email);

        jdbc.update("UPDATE password_reset_otps SET used=TRUE WHERE email=? AND used=FALSE", email);

        String otp = String.valueOf(100000 + random.nextInt(900000));
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(10);
        jdbc.update(
                "INSERT INTO password_reset_otps (email, otp, expires_at, used) VALUES (?, ?, ?, FALSE)",
                email, otp, Timestamp.valueOf(expiresAt));

        mailService.send(email, "Password reset OTP",
                "Your password reset OTP is " + otp + ". It expires in 10 minutes. Do not share this code.",
                "password-reset", null);
    }

    public void resetPassword(ResetPasswordRequest request) {
        String email = normalizeEmail(request.email());
        if (!StringUtils.hasText(request.newPassword()) || request.newPassword().length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 6 characters");
        }

        Integer otpId;
        try {
            otpId = jdbc.queryForObject("""
                    SELECT id FROM password_reset_otps
                    WHERE email=? AND otp=? AND used=FALSE AND expires_at > CURRENT_TIMESTAMP
                    ORDER BY id DESC LIMIT 1
                    """, Integer.class, email, request.otp());
        } catch (EmptyResultDataAccessException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired OTP");
        }

        jdbc.update("UPDATE app_users SET password_hash=? WHERE email=?", hash(request.newPassword()), email);
        jdbc.update("UPDATE password_reset_otps SET used=TRUE WHERE id=?", otpId);
    }

    private void validateRegistration(RegisterRequest request) {
        if (!StringUtils.hasText(request.name())
                || !StringUtils.hasText(request.email())
                || !StringUtils.hasText(request.phone())
                || !StringUtils.hasText(request.password())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name, email, phone and password are required");
        }
        if (request.password().length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 6 characters");
        }
    }

    private AppUser findUserByEmail(String email) {
        try {
            return jdbc.queryForObject("""
                    SELECT id, name, email, phone, role, status, join_date, profile_image
                    FROM app_users WHERE email=?
                    """, (rs, rowNum) -> new AppUser(
                    rs.getInt("id"),
                    rs.getString("name"),
                    rs.getString("email"),
                    rs.getString("phone"),
                    rs.getString("role"),
                    rs.getString("status"),
                    rs.getString("join_date"),
                    rs.getString("profile_image")
            ), email);
        } catch (EmptyResultDataAccessException ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No account found for this email");
        }
    }

    private String getPasswordHash(String email) {
        String passwordHash = jdbc.queryForObject(
                "SELECT password_hash FROM app_users WHERE email=?",
                String.class,
                email);
        return passwordHash == null ? "" : passwordHash;
    }

    private String normalizeEmail(String email) {
        if (!StringUtils.hasText(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required");
        }
        return email.trim().toLowerCase();
    }

    private String hash(String value) {
        if (value == null) return "";
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 is not available", ex);
        }
    }
}
