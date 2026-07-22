INSERT IGNORE INTO events (id, name, event_date, location, category, capacity, price, status) VALUES
(1, 'Dhaka International Tech Summit 2025', '2025-06-15', 'Dhaka', 'Conference', 1200, 2500, 'Upcoming'),
(2, 'Eid Fashion & Lifestyle Expo', '2025-06-05', 'Chittagong', 'Exhibition', 5000, 150, 'Active'),
(3, 'Bangladesh Startup Conclave', '2025-07-20', 'Dhaka', 'Conference', 800, 3000, 'Upcoming'),
(4, 'Sylhet Cultural Music Night', '2025-07-10', 'Sylhet', 'Concert', 3000, 500, 'Upcoming'),
(5, 'Bangabandhu Memorial Seminar', '2025-05-15', 'Dhaka', 'Seminar', 400, 0, 'Completed'),
(6, 'Rajshahi Agro Business Fair', '2025-08-01', 'Rajshahi', 'Exhibition', 8000, 50, 'Upcoming'),
(7, 'Khulna Wedding Planners Meet', '2025-05-25', 'Khulna', 'Wedding', 300, 1000, 'Active'),
(8, 'National Robotics Olympiad', '2025-09-10', 'Dhaka', 'Competition', 600, 500, 'Upcoming'),
(9, 'Cox''s Bazar Tourism Summit', '2025-04-20', 'Cox''s Bazar', 'Conference', 500, 1500, 'Completed'),
(10, 'Barishaler Jalsha - Folk Fest', '2025-10-05', 'Barisal', 'Festival', 10000, 100, 'Upcoming');

INSERT IGNORE INTO app_users (id, name, email, phone, role, status, join_date) VALUES
(1, 'Rahim Ahmed', 'rahim.ahmed@gmail.com', '01711-234567', 'Admin', 'Active', '2024-01-10'),
(2, 'Karim Hossain', 'karim.h@yahoo.com', '01812-345678', 'Organizer', 'Active', '2024-02-14'),
(3, 'Nasrin Akter', 'nasrin.akter@outlook.com', '01912-456789', 'Attendee', 'Active', '2024-03-02'),
(4, 'Farhan Islam', 'farhan.islam@gmail.com', '01611-567890', 'Attendee', 'Inactive', '2024-03-15'),
(5, 'Sumaiya Begum', 'sumaiya.b@gmail.com', '01511-678901', 'Organizer', 'Active', '2024-04-05'),
(6, 'Tanvir Rahman', 'tanvir.r@gmail.com', '01311-789012', 'Attendee', 'Active', '2024-04-20'),
(7, 'Sabrina Khanam', 'sabrina.k@gmail.com', '01711-890123', 'Organizer', 'Active', '2024-05-01'),
(8, 'Mizanur Rahman', 'mizan.r@yahoo.com', '01811-901234', 'Attendee', 'Banned', '2024-05-10'),
(9, 'Anika Sultana', 'anika.s@gmail.com', '01911-012345', 'Attendee', 'Active', '2024-06-01'),
(10, 'Jahangir Alam', 'jahangir.a@gmail.com', '01611-123456', 'Organizer', 'Active', '2024-06-15');

UPDATE app_users
SET password_hash = '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9'
WHERE password_hash IS NULL;

INSERT IGNORE INTO bookings (id, user_name, event_name, booking_date, seats, total, status) VALUES
(1, 'Rahim Ahmed', 'Dhaka International Tech Summit 2025', '2025-05-01', 2, 5000, 'Confirmed'),
(2, 'Nasrin Akter', 'Sylhet Cultural Music Night', '2025-05-03', 4, 2000, 'Pending'),
(3, 'Farhan Islam', 'Eid Fashion & Lifestyle Expo', '2025-05-04', 1, 150, 'Confirmed'),
(4, 'Sumaiya Begum', 'Khulna Wedding Planners Meet', '2025-05-05', 3, 3000, 'Cancelled'),
(5, 'Tanvir Rahman', 'Bangladesh Startup Conclave', '2025-05-06', 2, 6000, 'Confirmed'),
(6, 'Sabrina Khanam', 'National Robotics Olympiad', '2025-05-07', 1, 500, 'Pending'),
(7, 'Anika Sultana', 'Rajshahi Agro Business Fair', '2025-05-08', 5, 250, 'Confirmed'),
(8, 'Jahangir Alam', 'Barishaler Jalsha - Folk Fest', '2025-05-09', 6, 600, 'Pending');

INSERT IGNORE INTO vendors (id, name, service, contact, rating, status, city, events) VALUES
(1, 'Sound Master BD', 'Audio/Sound System', '01711-234501', 4.8, 'Active', 'Dhaka', 87),
(2, 'Royal Catering Service', 'Food & Catering', '01811-345602', 4.5, 'Active', 'Chittagong', 142),
(3, 'Dream Decor BD', 'Event Decoration', '01911-456703', 4.2, 'Active', 'Dhaka', 63),
(4, 'Photo Studio Pro', 'Photography & Video', '01611-567804', 4.9, 'Active', 'Sylhet', 201),
(5, 'Stage & Lights BD', 'Stage & Lighting', '01511-678905', 3.8, 'Inactive', 'Rajshahi', 34),
(6, 'Elegant Flowers', 'Floral Arrangement', '01311-789006', 4.6, 'Active', 'Dhaka', 78),
(7, 'DJ Basha Entertainment', 'DJ & Music', '01711-890107', 4.3, 'Active', 'Khulna', 55),
(8, 'SafeGuard Security', 'Event Security', '01811-901208', 4.1, 'Active', 'Dhaka', 120);

INSERT IGNORE INTO payments (id, user_name, event_name, amount, method, payment_date, status) VALUES
(1001, 'Rahim Ahmed', 'Dhaka International Tech Summit', 5000, 'bKash', '2025-05-01', 'Success'),
(1002, 'Nasrin Akter', 'Sylhet Cultural Music Night', 2000, 'Nagad', '2025-05-03', 'Pending'),
(1003, 'Farhan Islam', 'Eid Fashion & Lifestyle Expo', 150, 'Rocket', '2025-05-04', 'Success'),
(1004, 'Sumaiya Begum', 'Khulna Wedding Planners Meet', 3000, 'bKash', '2025-05-05', 'Failed'),
(1005, 'Tanvir Rahman', 'Bangladesh Startup Conclave', 6000, 'Visa Card', '2025-05-06', 'Success'),
(1006, 'Sabrina Khanam', 'National Robotics Olympiad', 500, 'Nagad', '2025-05-07', 'Pending'),
(1007, 'Anika Sultana', 'Rajshahi Agro Business Fair', 250, 'bKash', '2025-05-08', 'Success'),
(1008, 'Jahangir Alam', 'Barishaler Jalsha', 600, 'Dutch-Bangla', '2025-05-09', 'Success'),
(1009, 'Karim Hossain', 'Dhaka International Tech Summit', 2500, 'Visa Card', '2025-05-10', 'Pending'),
(1010, 'Mizanur Rahman', 'Eid Fashion & Lifestyle Expo', 300, 'Rocket', '2025-05-11', 'Failed');

INSERT IGNORE INTO reviews (id, user_name, event_name, rating, comment_text, review_date, avatar) VALUES
(1, 'Rahim Ahmed', 'Dhaka International Tech Summit 2025', 5, 'Excellent event management and smooth operations.', '2025-05-02', 'RA'),
(2, 'Nasrin Akter', 'Sylhet Cultural Music Night', 4, 'Excellent performance by all artists. The sound system was top-notch!', '2025-05-03', 'NA'),
(3, 'Farhan Islam', 'Eid Fashion & Lifestyle Expo', 3, 'Good variety of stalls but the venue was a bit crowded.', '2025-05-04', 'FI'),
(4, 'Sumaiya Begum', 'Khulna Wedding Planners Meet', 5, 'Wonderful experience! Got great vendors for our upcoming wedding.', '2025-05-05', 'SB'),
(5, 'Tanvir Rahman', 'Bangladesh Startup Conclave', 5, 'Inspiring talks and amazing networking opportunities. Highly recommend!', '2025-05-06', 'TR'),
(6, 'Anika Sultana', 'Rajshahi Agro Business Fair', 4, 'Very informative fair. Learned a lot about agro business.', '2025-05-08', 'AS');

INSERT IGNORE INTO system_settings (
  id, site_name, support_email, support_phone, booking_enabled, payment_enabled,
  review_enabled, auto_confirm_bookings, currency, platform_fee_percent, cancellation_window_hours
) VALUES (
  1, 'Smart Event Management', 'support@smartevent.local', '01700-000000',
  TRUE, TRUE, TRUE, FALSE, 'BDT', 2.5, 24
);
