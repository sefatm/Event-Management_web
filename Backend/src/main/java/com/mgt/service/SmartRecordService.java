package com.mgt.service;

import com.mgt.model.SmartRecord;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class SmartRecordService {
    private final JdbcTemplate jdbc;
    private final MailService mailService;

    private final RowMapper<SmartRecord> mapper = (rs, n) -> new SmartRecord(
            rs.getInt("id"), rs.getString("module"), rs.getString("title"),
            rs.getString("category"), rs.getString("owner"), rs.getString("contact"),
            rs.getString("event_name"), rs.getString("start_date"), rs.getString("end_date"),
            rs.getObject("amount") == null ? null : rs.getDouble("amount"),
            rs.getObject("capacity") == null ? null : rs.getInt("capacity"),
            rs.getString("status"), rs.getString("location"), rs.getString("details"),
            rs.getString("created_at")
    );

    public SmartRecordService(JdbcTemplate jdbc, MailService mailService) { this.jdbc = jdbc; this.mailService = mailService; }

    public List<SmartRecord> findAll(String module, String search) {
        StringBuilder sql = new StringBuilder("SELECT * FROM smart_records WHERE module=?");
        if (search != null && !search.isBlank()) sql.append(" AND (LOWER(title) LIKE ? OR LOWER(owner) LIKE ? OR LOWER(event_name) LIKE ?)");
        sql.append(" ORDER BY id DESC");
        if (search == null || search.isBlank()) return jdbc.query(sql.toString(), mapper, module);
        String q = "%" + search.toLowerCase() + "%";
        return jdbc.query(sql.toString(), mapper, module, q, q, q);
    }

    public SmartRecord create(SmartRecord r) {
        KeyHolder kh = new GeneratedKeyHolder();
        String createdAt = r.createdAt() == null || r.createdAt().isBlank() ? LocalDateTime.now().toString() : r.createdAt();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement("INSERT INTO smart_records (module,title,category,owner,contact,event_name,start_date,end_date,amount,capacity,status,location,details,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)", Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, r.module()); ps.setString(2, r.title()); ps.setString(3, r.category());
            ps.setString(4, r.owner()); ps.setString(5, r.contact()); ps.setString(6, r.eventName());
            ps.setString(7, r.startDate()); ps.setString(8, r.endDate());
            if (r.amount() == null) ps.setNull(9, java.sql.Types.DECIMAL); else ps.setDouble(9, r.amount());
            if (r.capacity() == null) ps.setNull(10, java.sql.Types.INTEGER); else ps.setInt(10, r.capacity());
            ps.setString(11, r.status() == null ? "Pending" : r.status()); ps.setString(12, r.location());
            ps.setString(13, r.details()); ps.setString(14, createdAt); return ps;
        }, kh);
        Number key = kh.getKey();
        SmartRecord created = r.withId(key == null ? null : key.intValue());
        notifyIfEmail(created, "New " + created.module() + " record created", "Your request '" + created.title() + "' has been created with status " + created.status() + ".");
        return created;
    }

    public SmartRecord update(Integer id, SmartRecord r) {
        int n = jdbc.update("UPDATE smart_records SET title=?,category=?,owner=?,contact=?,event_name=?,start_date=?,end_date=?,amount=?,capacity=?,status=?,location=?,details=? WHERE id=?",
                r.title(), r.category(), r.owner(), r.contact(), r.eventName(), r.startDate(), r.endDate(), r.amount(), r.capacity(), r.status(), r.location(), r.details(), id);
        if (n == 0) throw new NoSuchElementException("Record not found: " + id);
        return r.withId(id);
    }

    public SmartRecord updateStatus(Integer id, String status) {
        if (jdbc.update("UPDATE smart_records SET status=? WHERE id=?", status, id) == 0) throw new NoSuchElementException("Record not found: " + id);
        SmartRecord updated = jdbc.queryForObject("SELECT * FROM smart_records WHERE id=?", mapper, id);
        notifyIfEmail(updated, "Status updated: " + updated.title(), "Your " + updated.module() + " status is now " + updated.status() + ".");
        return updated;
    }

    private void notifyIfEmail(SmartRecord r, String subject, String body) {
        if (r.contact() != null && r.contact().contains("@")) {
            try { mailService.send(r.contact().trim(), subject, body, r.module(), r.id()); } catch (Exception ignored) { }
        }
    }

    public void delete(Integer id) {
        if (jdbc.update("DELETE FROM smart_records WHERE id=?", id) == 0) throw new NoSuchElementException("Record not found: " + id);
    }
}
