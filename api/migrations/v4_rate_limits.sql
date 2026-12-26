-- OptiScale Digital V4.0 — Non-Destructive Database Migration
-- Preserves all existing contacts, bookings, blog_posts, and subscribers records.
-- Run in Hostinger phpMyAdmin -> SQL tab against your existing OptiScale database.

CREATE TABLE IF NOT EXISTS rate_limits (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    key_hash CHAR(64) NOT NULL,
    scope VARCHAR(40) NOT NULL,
    attempted_at DATETIME NOT NULL,
    INDEX idx_rate_key_time (key_hash, attempted_at),
    INDEX idx_rate_time (attempted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
