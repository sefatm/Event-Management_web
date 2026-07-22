CREATE TABLE IF NOT EXISTS events (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  event_date VARCHAR(20) NOT NULL,
  location VARCHAR(120) NOT NULL,
  category VARCHAR(120) NOT NULL,
  capacity INT NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  status VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS app_users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(40) NOT NULL,
  role VARCHAR(40) NOT NULL,
  status VARCHAR(40) NOT NULL,
  join_date VARCHAR(20) NOT NULL,
  password_hash VARCHAR(128),
  profile_image VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS password_reset_otps (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(160) NOT NULL,
  otp VARCHAR(10) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_name VARCHAR(120) NOT NULL,
  event_name VARCHAR(255) NOT NULL,
  booking_date VARCHAR(20) NOT NULL,
  seats INT NOT NULL,
  total DECIMAL(12,2) NOT NULL,
  status VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS vendors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(160) NOT NULL,
  service VARCHAR(120) NOT NULL,
  contact VARCHAR(40) NOT NULL,
  rating DECIMAL(3,1) NOT NULL,
  status VARCHAR(40) NOT NULL,
  city VARCHAR(120) NOT NULL,
  events INT NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
  id INT PRIMARY KEY,
  user_name VARCHAR(120) NOT NULL,
  event_name VARCHAR(255) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  method VARCHAR(60) NOT NULL,
  payment_date VARCHAR(20) NOT NULL,
  status VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_name VARCHAR(120) NOT NULL,
  event_name VARCHAR(255) NOT NULL,
  rating INT NOT NULL,
  comment_text TEXT NOT NULL,
  review_date VARCHAR(20) NOT NULL,
  avatar VARCHAR(10) NOT NULL
);

CREATE TABLE IF NOT EXISTS system_settings (
  id INT PRIMARY KEY,
  site_name VARCHAR(160) NOT NULL,
  support_email VARCHAR(160) NOT NULL,
  support_phone VARCHAR(40) NOT NULL,
  booking_enabled BOOLEAN NOT NULL,
  payment_enabled BOOLEAN NOT NULL,
  review_enabled BOOLEAN NOT NULL,
  auto_confirm_bookings BOOLEAN NOT NULL,
  currency VARCHAR(20) NOT NULL,
  platform_fee_percent DECIMAL(5,2) NOT NULL,
  cancellation_window_hours INT NOT NULL
);

CREATE TABLE IF NOT EXISTS smart_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  module VARCHAR(60) NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(120), owner VARCHAR(160), contact VARCHAR(80), event_name VARCHAR(200),
  start_date VARCHAR(30), end_date VARCHAR(30), amount DECIMAL(14,2), capacity INT,
  status VARCHAR(40) NOT NULL DEFAULT 'Pending', location VARCHAR(255), details TEXT,
  created_at VARCHAR(40) NOT NULL,
  INDEX idx_smart_module (module), INDEX idx_smart_status (status)
);

CREATE TABLE IF NOT EXISTS notification_logs (
  id INT PRIMARY KEY AUTO_INCREMENT, recipient VARCHAR(160) NOT NULL, subject VARCHAR(255) NOT NULL,
  module VARCHAR(80), reference_id INT, status VARCHAR(20) NOT NULL, error_message TEXT, created_at DATETIME NOT NULL, is_read BOOLEAN NOT NULL DEFAULT FALSE
);
