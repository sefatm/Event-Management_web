package com.mgt.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    private final JdbcTemplate jdbc;
    private final String mailUser;
    private final String mailPassword;
    private final boolean mailEnabled;

    public NotificationController(JdbcTemplate jdbc,
                                  @Value("${spring.mail.username:}") String mailUser,
                                  @Value("${spring.mail.password:}") String mailPassword,
                                  @Value("${app.mail.enabled:true}") boolean mailEnabled) {
        this.jdbc = jdbc;
        this.mailUser = mailUser;
        this.mailPassword = mailPassword;
        this.mailEnabled = mailEnabled;
    }

    @GetMapping("/recent")
    public List<Map<String, Object>> recent(@RequestParam(defaultValue = "8") int limit) {
        int safeLimit = Math.min(Math.max(limit, 1), 30);
        return jdbc.queryForList("SELECT id,recipient,subject,module,reference_id,status,error_message,created_at,is_read " +
                "FROM notification_logs ORDER BY id DESC LIMIT " + safeLimit);
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        Integer unread = jdbc.queryForObject("SELECT COUNT(*) FROM notification_logs WHERE is_read=FALSE", Integer.class);
        Integer failed = jdbc.queryForObject("SELECT COUNT(*) FROM notification_logs WHERE status='FAILED'", Integer.class);
        boolean configured = mailEnabled && !mailUser.isBlank() && !mailPassword.isBlank();
        return Map.of("unread", unread == null ? 0 : unread,
                "failed", failed == null ? 0 : failed,
                "mailConfigured", configured,
                "mailEnabled", mailEnabled);
    }

    @PatchMapping("/read-all")
    public Map<String, Object> readAll() {
        int updated = jdbc.update("UPDATE notification_logs SET is_read=TRUE WHERE is_read=FALSE");
        return Map.of("updated", updated);
    }
}
