package com.mgt.config;
import org.springframework.boot.CommandLineRunner;import org.springframework.jdbc.core.JdbcTemplate;import org.springframework.stereotype.Component;
@Component public class AdvancedMigration implements CommandLineRunner{
 private final JdbcTemplate j; public AdvancedMigration(JdbcTemplate j){this.j=j;}
 public void run(String...a){String[] q={
 "ALTER TABLE events ADD COLUMN organizer_id INT NULL",
 "ALTER TABLE events ADD COLUMN description TEXT NULL",
 "ALTER TABLE events ADD COLUMN banner_url VARCHAR(500) NULL",
 "ALTER TABLE events ADD COLUMN approval_status VARCHAR(30) DEFAULT 'Draft'",
 "ALTER TABLE events ADD COLUMN rejection_reason TEXT NULL",
 "ALTER TABLE bookings ADD COLUMN user_id INT NULL",
 "ALTER TABLE bookings ADD COLUMN event_id INT NULL",
 "ALTER TABLE bookings ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP",
 "CREATE TABLE IF NOT EXISTS tickets(id INT PRIMARY KEY AUTO_INCREMENT,event_id INT NOT NULL,user_id INT NOT NULL,ticket_no VARCHAR(80) UNIQUE,qr_token VARCHAR(160) UNIQUE,ticket_type VARCHAR(50),price DECIMAL(12,2),status VARCHAR(30) DEFAULT 'VALID',checked_in_at DATETIME NULL,gate_name VARCHAR(80),created_at DATETIME DEFAULT CURRENT_TIMESTAMP)",
 "CREATE TABLE IF NOT EXISTS refunds(id INT PRIMARY KEY AUTO_INCREMENT,ticket_id INT,user_id INT,amount DECIMAL(12,2),reason TEXT,status VARCHAR(30) DEFAULT 'Requested',created_at DATETIME DEFAULT CURRENT_TIMESTAMP,updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)",
 "ALTER TABLE refunds ADD COLUMN payment_id INT NULL",
 "ALTER TABLE refunds ADD COLUMN booking_id INT NULL",
 "ALTER TABLE refunds ADD COLUMN action_by VARCHAR(160) NULL",
 "ALTER TABLE refunds ADD COLUMN admin_note TEXT NULL",
 "ALTER TABLE refunds ADD COLUMN refund_method VARCHAR(80) NULL",
 "ALTER TABLE refunds ADD COLUMN refund_reference VARCHAR(160) NULL",
 "ALTER TABLE refunds ADD COLUMN processed_at DATETIME NULL",
 "CREATE TABLE IF NOT EXISTS user_notifications(id INT PRIMARY KEY AUTO_INCREMENT,user_id INT,title VARCHAR(180),message TEXT,type VARCHAR(40),action_url VARCHAR(255),is_read BOOLEAN DEFAULT FALSE,created_at DATETIME DEFAULT CURRENT_TIMESTAMP)",
 "CREATE TABLE IF NOT EXISTS audit_logs(id BIGINT PRIMARY KEY AUTO_INCREMENT,user_email VARCHAR(160),role_name VARCHAR(40),action_name VARCHAR(100),entity_type VARCHAR(80),entity_id VARCHAR(80),details TEXT,ip_address VARCHAR(80),created_at DATETIME DEFAULT CURRENT_TIMESTAMP)",
 "CREATE TABLE IF NOT EXISTS integration_settings(id INT PRIMARY KEY AUTO_INCREMENT,provider_type VARCHAR(40),provider_name VARCHAR(80),config_json TEXT,is_active BOOLEAN DEFAULT FALSE,updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)",
 "CREATE TABLE IF NOT EXISTS file_assets(id BIGINT PRIMARY KEY AUTO_INCREMENT,owner_id INT,module_name VARCHAR(80),original_name VARCHAR(255),stored_name VARCHAR(255),content_type VARCHAR(100),size_bytes BIGINT,url_path VARCHAR(500),created_at DATETIME DEFAULT CURRENT_TIMESTAMP)"
 };for(String x:q)try{j.execute(x);}catch(Exception ignored){}}
}
