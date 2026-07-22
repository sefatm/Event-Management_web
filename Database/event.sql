CREATE DATABASE  IF NOT EXISTS `event` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `event`;
-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: localhost    Database: event
-- ------------------------------------------------------
-- Server version	8.0.45

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `app_users`
--

DROP TABLE IF EXISTS `app_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `app_users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `email` varchar(160) NOT NULL,
  `phone` varchar(40) NOT NULL,
  `role` varchar(40) NOT NULL,
  `status` varchar(40) NOT NULL,
  `join_date` date NOT NULL,
  `password_hash` varchar(128) DEFAULT NULL,
  `profile_image` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `app_users`
--

LOCK TABLES `app_users` WRITE;
/*!40000 ALTER TABLE `app_users` DISABLE KEYS */;
INSERT INTO `app_users` VALUES (1,'SEFAT MAHMUD','sefatmahmud995@gmail.com','01728444584','Admin','Active','2024-01-10','3541f31335e7208298612534f8abe6e41c53a81ba9ed83ce25ec81a685559ddb','/uploads/profiles/user-1-4074c596-ce48-4e99-8375-1cd4d59251e7.png'),(2,'Karim Hossain','karim.h@yahoo.com','01812-345678','Organizer','Active','2024-02-14','240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',NULL),(3,'Nasrin Akter','nasrin.akter@outlook.com','01912-456789','Attendee','Active','2024-03-02','240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',NULL),(4,'Farhan Islam','farhan.islam@gmail.com','01611-567890','Attendee','Inactive','2024-03-15','240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',NULL),(5,'Sumaiya Begum','sumaiya.b@gmail.com','01511-678901','Organizer','Active','2024-04-05','240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',NULL),(6,'Tanvir Rahman','tanvir.r@gmail.com','01311-789012','Attendee','Active','2024-04-20','240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',NULL),(7,'Sabrina Khanam','sabrina.k@gmail.com','01711-890123','Organizer','Active','2024-05-01','240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',NULL),(8,'Mizanur Rahman','mizan.r@yahoo.com','01811-901234','Attendee','Banned','2024-05-10','240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',NULL),(9,'Anika Sultana','anika.s@gmail.com','01911-012345','Attendee','Active','2024-06-01','240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',NULL),(10,'Jahangir Alam','jahangir.a@gmail.com','01611-123456','Organizer','Active','2024-06-15','240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',NULL),(11,'Mahadi Hasan','sefatmahmud1995@gmail.com','01728444584','Organizer','Active','2026-07-11','3541f31335e7208298612534f8abe6e41c53a81ba9ed83ce25ec81a685559ddb','/uploads/profiles/user-11-461faf68-2480-4248-a926-0c44bb30c0bc.jpg'),(12,'Tasrif Zaman','sefat584@yahoo.com','01822644803','Attendee','Active','2026-07-11','3541f31335e7208298612534f8abe6e41c53a81ba9ed83ce25ec81a685559ddb',NULL);
/*!40000 ALTER TABLE `app_users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_email` varchar(160) DEFAULT NULL,
  `role_name` varchar(40) DEFAULT NULL,
  `action_name` varchar(100) DEFAULT NULL,
  `entity_type` varchar(80) DEFAULT NULL,
  `entity_id` varchar(80) DEFAULT NULL,
  `details` text,
  `ip_address` varchar(80) DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `event_id` int DEFAULT NULL,
  `user_name` varchar(120) NOT NULL,
  `event_name` varchar(255) NOT NULL,
  `booking_date` date NOT NULL,
  `seats` int NOT NULL,
  `total` decimal(12,2) NOT NULL,
  `status` varchar(40) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_bookings_user_id` (`user_id`),
  KEY `idx_bookings_event_id` (`event_id`),
  KEY `idx_bookings_status` (`status`),
  CONSTRAINT `fk_bookings_event` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_bookings_user` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (1,NULL,1,'Rahim Ahmed','Dhaka International Tech Summit 2025','2025-05-01',2,5000.00,'Confirmed','2026-07-14 09:39:09'),(2,3,4,'Nasrin Akter','Sylhet Cultural Music Night','2025-05-03',4,2000.00,'Pending','2026-07-14 09:39:09'),(3,4,2,'Farhan Islam','Eid Fashion & Lifestyle Expo','2025-05-04',1,150.00,'Confirmed','2026-07-14 09:39:09'),(4,5,7,'Sumaiya Begum','Khulna Wedding Planners Meet','2025-05-05',3,3000.00,'Cancelled','2026-07-14 09:39:09'),(5,6,3,'Tanvir Rahman','Bangladesh Startup Conclave','2025-05-06',2,6000.00,'Confirmed','2026-07-14 09:39:09'),(6,7,8,'Sabrina Khanam','National Robotics Olympiad','2025-05-07',1,500.00,'Pending','2026-07-14 09:39:09'),(7,9,6,'Anika Sultana','Rajshahi Agro Business Fair','2025-05-08',5,250.00,'Confirmed','2026-07-14 09:39:09'),(8,10,10,'Jahangir Alam','Barishaler Jalsha - Folk Fest','2025-05-09',6,600.00,'Pending','2026-07-14 09:39:09');
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `events`
--

DROP TABLE IF EXISTS `events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `events` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `event_date` date NOT NULL,
  `location` varchar(120) NOT NULL,
  `category` varchar(120) NOT NULL,
  `capacity` int NOT NULL,
  `price` decimal(12,2) NOT NULL,
  `status` varchar(40) NOT NULL,
  `organizer_id` int DEFAULT NULL,
  `description` text,
  `banner_url` varchar(500) DEFAULT NULL,
  `approval_status` varchar(30) NOT NULL DEFAULT 'Draft',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_events_organizer_id` (`organizer_id`),
  KEY `idx_events_approval_status` (`approval_status`),
  KEY `idx_events_event_date` (`event_date`),
  CONSTRAINT `fk_events_organizer` FOREIGN KEY (`organizer_id`) REFERENCES `app_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `events`
--

LOCK TABLES `events` WRITE;
/*!40000 ALTER TABLE `events` DISABLE KEYS */;
INSERT INTO `events` VALUES (1,'Dhaka International Tech Summit 2025','2025-06-15','Dhaka','Conference',1200,2500.00,'Upcoming',2,'Bangladesh technology conference and networking summit.',NULL,'Approved','2026-07-14 09:39:10','2026-07-14 09:39:10'),(2,'Eid Fashion & Lifestyle Expo','2025-06-05','Chittagong','Exhibition',5000,150.00,'Active',5,'Fashion and lifestyle exhibition for Eid.',NULL,'Approved','2026-07-14 09:39:10','2026-07-14 09:39:10'),(3,'Bangladesh Startup Conclave','2025-07-20','Dhaka','Conference',800,3000.00,'Upcoming',7,'Startup founders, investors and technology leaders conference.',NULL,'Approved','2026-07-14 09:39:10','2026-07-14 09:39:10'),(4,'Sylhet Cultural Music Night','2025-07-10','Sylhet','Concert',3000,500.00,'Upcoming',10,'Cultural music night featuring local artists.',NULL,'Approved','2026-07-14 09:39:10','2026-07-14 09:39:10'),(5,'Bangabandhu Memorial Seminar','2025-05-15','Dhaka','Seminar',400,0.00,'Completed',11,'Memorial seminar and public discussion.',NULL,'Approved','2026-07-14 09:39:10','2026-07-14 09:39:10'),(6,'Rajshahi Agro Business Fair','2025-08-01','Rajshahi','Exhibition',8000,50.00,'Upcoming',2,'Agriculture products and business networking fair.',NULL,'Approved','2026-07-14 09:39:10','2026-07-14 09:39:10'),(7,'Khulna Wedding Planners Meet','2025-05-25','Khulna','Wedding',300,1000.00,'Active',5,'Wedding planners and vendor networking event.',NULL,'Approved','2026-07-14 09:39:10','2026-07-14 09:39:10'),(8,'National Robotics Olympiad','2025-09-10','Dhaka','Competition',600,500.00,'Upcoming',7,'National robotics competition for students and innovators.',NULL,'Approved','2026-07-14 09:39:10','2026-07-14 09:39:10'),(9,'Cox\'s Bazar Tourism Summit','2025-04-20','Cox\'s Bazar','Conference',500,1500.00,'Completed',10,'Tourism development summit in Cox\'s Bazar.',NULL,'Approved','2026-07-14 09:39:10','2026-07-14 09:39:10'),(10,'Barishaler Jalsha - Folk Fest','2025-10-05','Barisal','Festival',10000,100.00,'Upcoming',11,'Folk music and cultural festival.',NULL,'Approved','2026-07-14 09:39:10','2026-07-14 09:39:10');
/*!40000 ALTER TABLE `events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `file_assets`
--

DROP TABLE IF EXISTS `file_assets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `file_assets` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `owner_id` int DEFAULT NULL,
  `module_name` varchar(80) DEFAULT NULL,
  `original_name` varchar(255) DEFAULT NULL,
  `stored_name` varchar(255) DEFAULT NULL,
  `content_type` varchar(100) DEFAULT NULL,
  `size_bytes` bigint DEFAULT NULL,
  `url_path` varchar(500) DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_file_assets_owner_id` (`owner_id`),
  CONSTRAINT `fk_file_assets_owner` FOREIGN KEY (`owner_id`) REFERENCES `app_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `file_assets`
--

LOCK TABLES `file_assets` WRITE;
/*!40000 ALTER TABLE `file_assets` DISABLE KEYS */;
/*!40000 ALTER TABLE `file_assets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `integration_settings`
--

DROP TABLE IF EXISTS `integration_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `integration_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `provider_type` varchar(40) DEFAULT NULL,
  `provider_name` varchar(80) DEFAULT NULL,
  `config_json` text,
  `is_active` tinyint(1) DEFAULT '0',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `integration_settings`
--

LOCK TABLES `integration_settings` WRITE;
/*!40000 ALTER TABLE `integration_settings` DISABLE KEYS */;
/*!40000 ALTER TABLE `integration_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notification_logs`
--

DROP TABLE IF EXISTS `notification_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notification_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `recipient` varchar(160) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `module` varchar(80) DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `status` varchar(20) NOT NULL,
  `error_message` text,
  `created_at` datetime NOT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notification_logs`
--

LOCK TABLES `notification_logs` WRITE;
/*!40000 ALTER TABLE `notification_logs` DISABLE KEYS */;
INSERT INTO `notification_logs` VALUES (1,'sefatmahmud995@gmail.com','Password reset OTP','password-reset',NULL,'FAILED','MAIL_USERNAME and MAIL_FROM are not configured','2026-07-11 01:20:42',1),(2,'sefatmahmud995@gmail.com','Password reset OTP','password-reset',NULL,'FAILED','MAIL_USERNAME and MAIL_FROM are not configured','2026-07-11 01:20:45',1),(3,'sefatmahmud995@gmail.com','Password reset OTP','password-reset',NULL,'FAILED','Authentication failed','2026-07-11 01:39:54',1),(4,'sefatmahmud995@gmail.com','Password reset OTP','password-reset',NULL,'FAILED','Authentication failed','2026-07-11 01:43:19',1),(5,'sefatmahmud995@gmail.com','Password reset OTP','password-reset',NULL,'FAILED','Authentication failed','2026-07-11 01:47:42',1),(6,'sefatmahmud995@gmail.com','Password reset OTP','password-reset',NULL,'FAILED','Authentication failed','2026-07-11 01:51:27',1),(7,'sefatmahmud995@gmail.com','Password reset OTP','password-reset',NULL,'FAILED','Authentication failed','2026-07-11 02:06:15',0),(8,'sefatmahmud995@gmail.com','Password reset OTP','password-reset',NULL,'FAILED','Authentication failed','2026-07-11 02:13:17',0),(9,'sefatmahmud995@gmail.com','Password reset OTP','password-reset',NULL,'SENT',NULL,'2026-07-11 02:24:37',0),(10,'sefatmahmud1995@gmail.com','Welcome to Smart Event Management','registration',11,'SENT',NULL,'2026-07-11 02:27:21',0),(11,'sefat584@yahoo.com','Welcome to Smart Event Management','registration',12,'SENT',NULL,'2026-07-11 02:28:37',0);
/*!40000 ALTER TABLE `notification_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_otps`
--

DROP TABLE IF EXISTS `password_reset_otps`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_otps` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(160) NOT NULL,
  `otp` varchar(10) NOT NULL,
  `expires_at` timestamp NOT NULL,
  `used` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_otp_email` (`email`),
  KEY `idx_otp_expiry_used` (`expires_at`,`used`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_otps`
--

LOCK TABLES `password_reset_otps` WRITE;
/*!40000 ALTER TABLE `password_reset_otps` DISABLE KEYS */;
INSERT INTO `password_reset_otps` VALUES (1,'rahim.ahmed@gmail.com','667006','2026-07-10 18:08:15',1,'2026-07-10 17:58:15'),(2,'sefatmahmud995@gmail.com','641459','2026-07-10 18:50:37',1,'2026-07-10 18:40:37'),(3,'sefatmahmud995@gmail.com','906089','2026-07-10 19:30:42',1,'2026-07-10 19:20:42'),(4,'sefatmahmud995@gmail.com','810160','2026-07-10 19:30:45',1,'2026-07-10 19:20:44'),(5,'sefatmahmud995@gmail.com','825474','2026-07-10 19:49:50',1,'2026-07-10 19:39:50'),(6,'sefatmahmud995@gmail.com','571068','2026-07-10 19:53:16',1,'2026-07-10 19:43:15'),(7,'sefatmahmud995@gmail.com','510121','2026-07-10 19:57:39',1,'2026-07-10 19:47:38'),(8,'sefatmahmud995@gmail.com','423034','2026-07-10 20:01:24',1,'2026-07-10 19:51:24'),(9,'sefatmahmud995@gmail.com','698894','2026-07-10 20:16:11',1,'2026-07-10 20:06:11'),(10,'sefatmahmud995@gmail.com','419549','2026-07-10 20:23:13',1,'2026-07-10 20:13:13'),(11,'sefatmahmud995@gmail.com','194024','2026-07-10 20:34:32',1,'2026-07-10 20:24:31');
/*!40000 ALTER TABLE `password_reset_otps` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `event_id` int DEFAULT NULL,
  `booking_id` int DEFAULT NULL,
  `ticket_id` int DEFAULT NULL,
  `user_name` varchar(120) NOT NULL,
  `event_name` varchar(255) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `method` varchar(60) NOT NULL,
  `transaction_id` varchar(120) DEFAULT NULL,
  `gateway_reference` varchar(160) DEFAULT NULL,
  `payment_date` date NOT NULL,
  `status` varchar(40) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_payments_transaction_id` (`transaction_id`),
  KEY `idx_payments_user_id` (`user_id`),
  KEY `idx_payments_event_id` (`event_id`),
  KEY `idx_payments_booking_id` (`booking_id`),
  KEY `idx_payments_ticket_id` (`ticket_id`),
  CONSTRAINT `fk_payments_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_payments_event` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_payments_ticket` FOREIGN KEY (`ticket_id`) REFERENCES `tickets` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_payments_user` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1011 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (1001,NULL,1,1,NULL,'Rahim Ahmed','Dhaka International Tech Summit',5000.00,'bKash','TXN-1001',NULL,'2025-05-01','Success','2026-07-14 09:39:10'),(1002,3,4,2,NULL,'Nasrin Akter','Sylhet Cultural Music Night',2000.00,'Nagad','TXN-1002',NULL,'2025-05-03','Pending','2026-07-14 09:39:10'),(1003,4,2,3,NULL,'Farhan Islam','Eid Fashion & Lifestyle Expo',150.00,'Rocket','TXN-1003',NULL,'2025-05-04','Success','2026-07-14 09:39:10'),(1004,5,7,4,NULL,'Sumaiya Begum','Khulna Wedding Planners Meet',3000.00,'bKash','TXN-1004',NULL,'2025-05-05','Failed','2026-07-14 09:39:10'),(1005,6,3,5,NULL,'Tanvir Rahman','Bangladesh Startup Conclave',6000.00,'Visa Card','TXN-1005',NULL,'2025-05-06','Success','2026-07-14 09:39:10'),(1006,7,8,6,NULL,'Sabrina Khanam','National Robotics Olympiad',500.00,'Nagad','TXN-1006',NULL,'2025-05-07','Pending','2026-07-14 09:39:10'),(1007,9,6,7,NULL,'Anika Sultana','Rajshahi Agro Business Fair',250.00,'bKash','TXN-1007',NULL,'2025-05-08','Success','2026-07-14 09:39:10'),(1008,10,10,8,NULL,'Jahangir Alam','Barishaler Jalsha',600.00,'Dutch-Bangla','TXN-1008',NULL,'2025-05-09','Success','2026-07-14 09:39:10'),(1009,2,1,NULL,NULL,'Karim Hossain','Dhaka International Tech Summit',2500.00,'Visa Card','TXN-1009',NULL,'2025-05-10','Pending','2026-07-14 09:39:10'),(1010,8,2,NULL,NULL,'Mizanur Rahman','Eid Fashion & Lifestyle Expo',300.00,'Rocket','TXN-1010',NULL,'2025-05-11','Failed','2026-07-14 09:39:10');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `refunds`
--

DROP TABLE IF EXISTS `refunds`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `refunds` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ticket_id` int DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  `amount` decimal(12,2) DEFAULT NULL,
  `reason` text,
  `status` varchar(30) DEFAULT 'Requested',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_refunds_ticket_active` (`ticket_id`,`status`),
  KEY `idx_refunds_user_id` (`user_id`),
  CONSTRAINT `fk_refunds_ticket` FOREIGN KEY (`ticket_id`) REFERENCES `tickets` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_refunds_user` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `refunds`
--

LOCK TABLES `refunds` WRITE;
/*!40000 ALTER TABLE `refunds` DISABLE KEYS */;
/*!40000 ALTER TABLE `refunds` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `event_id` int DEFAULT NULL,
  `booking_id` int DEFAULT NULL,
  `user_name` varchar(120) NOT NULL,
  `event_name` varchar(255) NOT NULL,
  `rating` int NOT NULL,
  `comment_text` text NOT NULL,
  `review_date` date NOT NULL,
  `avatar` varchar(10) NOT NULL,
  `verified_attendee` tinyint(1) NOT NULL DEFAULT '0',
  `moderation_status` varchar(30) NOT NULL DEFAULT 'Published',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_reviews_user_event` (`user_id`,`event_id`),
  KEY `idx_reviews_event_id` (`event_id`),
  KEY `fk_reviews_booking` (`booking_id`),
  CONSTRAINT `fk_reviews_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_reviews_event` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_reviews_rating` CHECK ((`rating` between 1 and 5))
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (1,NULL,1,1,'Rahim Ahmed','Dhaka International Tech Summit 2025',5,'Excellent event management and smooth operations.','2025-05-02','RA',1,'Published'),(2,3,4,2,'Nasrin Akter','Sylhet Cultural Music Night',4,'Excellent performance by all artists. The sound system was top-notch!','2025-05-03','NA',1,'Published'),(3,4,2,3,'Farhan Islam','Eid Fashion & Lifestyle Expo',3,'Good variety of stalls but the venue was a bit crowded.','2025-05-04','FI',1,'Published'),(4,5,7,4,'Sumaiya Begum','Khulna Wedding Planners Meet',5,'Wonderful experience! Got great vendors for our upcoming wedding.','2025-05-05','SB',1,'Published'),(5,6,3,5,'Tanvir Rahman','Bangladesh Startup Conclave',5,'Inspiring talks and amazing networking opportunities. Highly recommend!','2025-05-06','TR',1,'Published'),(6,9,6,7,'Anika Sultana','Rajshahi Agro Business Fair',4,'Very informative fair. Learned a lot about agro business.','2025-05-08','AS',1,'Published');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `smart_records`
--

DROP TABLE IF EXISTS `smart_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `smart_records` (
  `id` int NOT NULL AUTO_INCREMENT,
  `module` varchar(60) NOT NULL,
  `title` varchar(200) NOT NULL,
  `category` varchar(120) DEFAULT NULL,
  `owner` varchar(160) DEFAULT NULL,
  `contact` varchar(80) DEFAULT NULL,
  `event_name` varchar(200) DEFAULT NULL,
  `start_date` datetime DEFAULT NULL,
  `end_date` datetime DEFAULT NULL,
  `amount` decimal(14,2) DEFAULT NULL,
  `capacity` int DEFAULT NULL,
  `status` varchar(40) NOT NULL DEFAULT 'Pending',
  `location` varchar(255) DEFAULT NULL,
  `details` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_smart_module` (`module`),
  KEY `idx_smart_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `smart_records`
--

LOCK TABLES `smart_records` WRITE;
/*!40000 ALTER TABLE `smart_records` DISABLE KEYS */;
INSERT INTO `smart_records` VALUES (1,'venues','International Convention City Bashundhara','Convention Center','Venue Authority','01700000001','Dhaka Tech Summit','2026-08-15 00:00:00','2026-08-15 00:00:00',250000.00,3000,'Available','Bashundhara, Dhaka','AC halls, parking, generator, CCTV and fire safety facilities','2026-07-11 10:00:00'),(2,'tickets','VIP Pass','VIP','Ticket Desk','01700000002','Dhaka Tech Summit','2026-07-15 00:00:00','2026-08-14 00:00:00',3500.00,250,'On Sale','Gate 2','Reserved seating, lounge and meal included','2026-07-11 10:10:00'),(3,'guests','Chief Guest Invitation','VIP Guest','Protocol Team','01700000003','Dhaka Tech Summit','2026-08-15 00:00:00','2026-08-15 00:00:00',0.00,4,'Confirmed','VIP Lounge','RSVP confirmed; vehicle and protocol support required','2026-07-11 10:20:00'),(4,'staff','Gate Operations Team','Operations','Event Manager','01700000004','Dhaka Tech Summit','2026-08-15 00:00:00','2026-08-15 00:00:00',18000.00,12,'Assigned','Main Gate','QR scanning, queue and re-entry control','2026-07-11 10:30:00'),(5,'budgets','Sound and Lighting Budget','Production','Finance Team','01700000005','Dhaka Tech Summit','2026-08-01 00:00:00','2026-08-15 00:00:00',180000.00,NULL,'Approved','Dhaka','Sound, stage lighting and LED screen budget','2026-07-11 10:40:00'),(6,'safety','Crowd and Emergency Plan','Safety','Safety Officer','999','Dhaka Tech Summit','2026-08-15 00:00:00','2026-08-15 00:00:00',45000.00,3000,'Under Review','Event Venue','Emergency exits, medical desk, fire extinguishers and evacuation plan','2026-07-11 10:50:00');
/*!40000 ALTER TABLE `smart_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_settings`
--

DROP TABLE IF EXISTS `system_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `system_settings` (
  `id` int NOT NULL,
  `site_name` varchar(160) NOT NULL,
  `support_email` varchar(160) NOT NULL,
  `support_phone` varchar(40) NOT NULL,
  `booking_enabled` tinyint(1) NOT NULL,
  `payment_enabled` tinyint(1) NOT NULL,
  `review_enabled` tinyint(1) NOT NULL,
  `auto_confirm_bookings` tinyint(1) NOT NULL,
  `currency` varchar(20) NOT NULL,
  `platform_fee_percent` decimal(5,2) NOT NULL,
  `cancellation_window_hours` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_settings`
--

LOCK TABLES `system_settings` WRITE;
/*!40000 ALTER TABLE `system_settings` DISABLE KEYS */;
INSERT INTO `system_settings` VALUES (1,'Smart Event Management','support@smartevent.local','01700-000000',1,1,1,0,'BDT',2.50,24);
/*!40000 ALTER TABLE `system_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tickets`
--

DROP TABLE IF EXISTS `tickets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tickets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `event_id` int NOT NULL,
  `user_id` int NOT NULL,
  `ticket_no` varchar(80) DEFAULT NULL,
  `qr_token` varchar(160) DEFAULT NULL,
  `ticket_type` varchar(50) DEFAULT NULL,
  `price` decimal(12,2) DEFAULT NULL,
  `status` varchar(30) DEFAULT 'VALID',
  `checked_in_at` datetime DEFAULT NULL,
  `gate_name` varchar(80) DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ticket_no` (`ticket_no`),
  UNIQUE KEY `qr_token` (`qr_token`),
  KEY `idx_tickets_event_id` (`event_id`),
  KEY `idx_tickets_user_id` (`user_id`),
  KEY `idx_tickets_status` (`status`),
  CONSTRAINT `fk_tickets_event` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_tickets_user` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tickets`
--

LOCK TABLES `tickets` WRITE;
/*!40000 ALTER TABLE `tickets` DISABLE KEYS */;
/*!40000 ALTER TABLE `tickets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_notifications`
--

DROP TABLE IF EXISTS `user_notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `title` varchar(180) DEFAULT NULL,
  `message` text,
  `type` varchar(40) DEFAULT NULL,
  `action_url` varchar(255) DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_notifications_user_id` (`user_id`),
  KEY `idx_user_notifications_read` (`is_read`),
  CONSTRAINT `fk_user_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_notifications`
--

LOCK TABLES `user_notifications` WRITE;
/*!40000 ALTER TABLE `user_notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendors`
--

DROP TABLE IF EXISTS `vendors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vendors` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(160) NOT NULL,
  `service` varchar(120) NOT NULL,
  `contact` varchar(40) NOT NULL,
  `rating` decimal(3,1) NOT NULL,
  `status` varchar(40) NOT NULL,
  `city` varchar(120) NOT NULL,
  `events` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendors`
--

LOCK TABLES `vendors` WRITE;
/*!40000 ALTER TABLE `vendors` DISABLE KEYS */;
INSERT INTO `vendors` VALUES (1,'Sound Master BD','Audio/Sound System','01711-234501',4.8,'Active','Dhaka',87),(2,'Royal Catering Service','Food & Catering','01811-345602',4.5,'Active','Chittagong',142),(3,'Dream Decor BD','Event Decoration','01911-456703',4.2,'Active','Dhaka',63),(4,'Photo Studio Pro','Photography & Video','01611-567804',4.9,'Active','Sylhet',201),(5,'Stage & Lights BD','Stage & Lighting','01511-678905',3.8,'Inactive','Rajshahi',34),(6,'Elegant Flowers','Floral Arrangement','01311-789006',4.6,'Active','Dhaka',78),(7,'DJ Basha Entertainment','DJ & Music','01711-890107',4.3,'Active','Khulna',55),(8,'SafeGuard Security','Event Security','01811-901208',4.1,'Active','Dhaka',120);
/*!40000 ALTER TABLE `vendors` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-07-14 15:40:37
