-- Run this in MySQL Workbench (File > Open SQL Script, then the lightning bolt)
CREATE DATABASE IF NOT EXISTS aditya_hospitality
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aditya_hospitality;

CREATE TABLE IF NOT EXISTS bookings (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ref         VARCHAR(12)  NOT NULL UNIQUE,
  name        VARCHAR(120) NOT NULL,
  email       VARCHAR(190) NOT NULL,
  check_in    DATE         NOT NULL,
  check_out   DATE         NOT NULL,
  room        VARCHAR(80)  NOT NULL,
  guests      TINYINT UNSIGNED NOT NULL DEFAULT 1,
  total_inr   DECIMAL(10,2) NOT NULL DEFAULT 0,
  status      ENUM('new','confirmed','cancelled') NOT NULL DEFAULT 'new',
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_dates (check_in, check_out),
  INDEX idx_email (email)
);

-- Handy queries:
-- SELECT * FROM bookings ORDER BY created_at DESC;
-- SELECT room, COUNT(*) AS n, SUM(total_inr) AS revenue FROM bookings GROUP BY room;
