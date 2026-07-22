package com.mgt.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class MailService {
    private final JavaMailSender sender;
    private final JdbcTemplate jdbc;
    private final String from;
    private final boolean enabled;

    public MailService(JavaMailSender sender, JdbcTemplate jdbc,
                       @Value("${app.mail.from:${spring.mail.username:}}") String from,
                       @Value("${app.mail.enabled:true}") boolean enabled) {
        this.sender = sender;
        this.jdbc = jdbc;
        this.from = from;
        this.enabled = enabled;
    }

    public void send(String to, String subject, String body, String module, Integer referenceId) {
        String status = "SENT";
        String error = null;
        try {
            if (!enabled) throw new IllegalStateException("Mail sending is disabled");
            if (from == null || from.isBlank()) throw new IllegalStateException("MAIL_USERNAME and MAIL_FROM are not configured");
            SimpleMailMessage msg = new SimpleMailMessage();
            if (from != null && !from.isBlank()) msg.setFrom(from);
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(body);
            sender.send(msg);
        } catch (Exception ex) {
            status = "FAILED";
            error = ex.getMessage();
            throw new IllegalStateException("Email could not be sent: " + (ex.getMessage() == null ? "check Gmail App Password and SMTP configuration" : ex.getMessage()), ex);
        } finally {
            try {
                jdbc.update("INSERT INTO notification_logs(recipient,subject,module,reference_id,status,error_message,created_at) VALUES (?,?,?,?,?,?,?)",
                        to, subject, module, referenceId, status, error, LocalDateTime.now());
            } catch (Exception ignored) { }
        }
    }
}
