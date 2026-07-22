package com.mgt.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class PaymentMigration implements CommandLineRunner {
    private final JdbcTemplate jdbc;
    public PaymentMigration(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @Override
    public void run(String... args) {
        String[] sql = {
            "ALTER TABLE payments MODIFY id INT NOT NULL AUTO_INCREMENT",
            "ALTER TABLE payments ADD COLUMN user_id INT NULL",
            "ALTER TABLE payments ADD COLUMN event_id INT NULL",
            "ALTER TABLE payments ADD COLUMN booking_id INT NULL",
            "ALTER TABLE payments ADD COLUMN ticket_id INT NULL",
            "ALTER TABLE payments ADD COLUMN transaction_id VARCHAR(120) NULL",
            "ALTER TABLE payments ADD COLUMN gateway_reference VARCHAR(160) NULL",
            "ALTER TABLE payments ADD COLUMN currency VARCHAR(10) DEFAULT 'BDT'",
            "ALTER TABLE payments ADD COLUMN service_charge DECIMAL(12,2) DEFAULT 0",
            "ALTER TABLE payments ADD COLUMN discount DECIMAL(12,2) DEFAULT 0",
            "ALTER TABLE payments ADD COLUMN refund_status VARCHAR(40) DEFAULT 'None'",
            "ALTER TABLE payments ADD COLUMN refundable_amount DECIMAL(12,2) DEFAULT 0",
            "ALTER TABLE payments ADD COLUMN refunded_amount DECIMAL(12,2) DEFAULT 0",
            "ALTER TABLE payments ADD COLUMN refund_method VARCHAR(80) NULL",
            "ALTER TABLE payments ADD COLUMN refund_reference VARCHAR(160) NULL",
            "ALTER TABLE payments ADD COLUMN refund_processed_at DATETIME NULL",
            "ALTER TABLE payments ADD COLUMN withdrawal_id INT NULL",
            "ALTER TABLE payments ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP",
            "ALTER TABLE tickets ADD COLUMN booking_id INT NULL",
            "ALTER TABLE tickets ADD COLUMN payment_id INT NULL",
            "ALTER TABLE tickets ADD COLUMN seats INT DEFAULT 1",
            "ALTER TABLE tickets ADD COLUMN attendee_name VARCHAR(160) NULL",
            "ALTER TABLE tickets ADD COLUMN attendee_email VARCHAR(160) NULL",
            "ALTER TABLE tickets ADD COLUMN qr_image_url VARCHAR(500) NULL",
            "CREATE TABLE IF NOT EXISTS payment_attempts(id BIGINT PRIMARY KEY AUTO_INCREMENT,user_id INT NOT NULL,event_id INT NOT NULL,booking_id INT NULL,method VARCHAR(40),amount DECIMAL(12,2),status VARCHAR(30),transaction_id VARCHAR(120),failure_reason VARCHAR(255),created_at DATETIME DEFAULT CURRENT_TIMESTAMP)",
            "CREATE TABLE IF NOT EXISTS coupons(id INT PRIMARY KEY AUTO_INCREMENT,code VARCHAR(40) UNIQUE,discount_type VARCHAR(20),discount_value DECIMAL(12,2),min_amount DECIMAL(12,2) DEFAULT 0,max_uses INT NULL,used_count INT DEFAULT 0,is_active BOOLEAN DEFAULT TRUE,expires_at DATETIME NULL)",
            "CREATE TABLE IF NOT EXISTS organizer_withdrawals(id INT PRIMARY KEY AUTO_INCREMENT,organizer_id INT NOT NULL,amount DECIMAL(12,2) NOT NULL,method VARCHAR(80),account_no VARCHAR(120),status VARCHAR(40) DEFAULT 'Pending',admin_note TEXT,requested_at DATETIME DEFAULT CURRENT_TIMESTAMP,processed_at DATETIME NULL)",
            "INSERT IGNORE INTO coupons(code,discount_type,discount_value,min_amount,max_uses,is_active) VALUES('WELCOME10','PERCENT',10,500,100,TRUE),('AYOJON100','FIXED',100,1000,100,TRUE)"
        };
        for (String q : sql) {
            try { jdbc.execute(q); } catch (Exception ignored) { }
        }
    }
}
