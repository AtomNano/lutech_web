-- ============================================================================
-- LUTECH PADANG WEB - MySQL Database Schema (Clean / Empty Initial Setup)
-- ============================================================================
-- Catatan:
-- 1. Aplikasi juga otomatis menjalankan CREATE TABLE IF NOT EXISTS saat server
--    pertama kali dijalankan (`npm start`), sehingga jika database kosong sudah
--    dibuat dan kredensial .env benar, seluruh tabel akan terbentuk otomatis.
-- 2. File SQL ini disediakan jika ingin mengimpor struktur tabel secara manual
--    via phpMyAdmin, aaPanel, atau MySQL CLI:
--      mysql -u <DB_USER> -p <DB_NAME> < database/schema.sql
-- 3. Nantinya saat data dump SQL terbaru dari server lama sudah tersedia,
--    tinggal import file dump tersebut ke database ini untuk menimpa/mengisi data.
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 1. Staff & Admin Accounts
CREATE TABLE IF NOT EXISTS `lutech_staff` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `username` VARCHAR(100) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) NOT NULL DEFAULT 'technician',
  `role_label` VARCHAR(100) NULL DEFAULT 'Teknisi',
  `phone` VARCHAR(50) NULL DEFAULT '',
  `password` VARCHAR(255) NOT NULL,
  `avatar_url` TEXT NULL,
  `last_login` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_lutech_staff_username` (`username`),
  KEY `idx_lutech_staff_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Company Profile & Settings (JSON store)
CREATE TABLE IF NOT EXISTS `lutech_company_info` (
  `id` VARCHAR(64) NOT NULL,
  `data` JSON NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Service Tickets
CREATE TABLE IF NOT EXISTS `lutech_tickets` (
  `id` VARCHAR(64) NOT NULL,
  `customer_name` VARCHAR(255) NULL DEFAULT '',
  `customer_phone` VARCHAR(64) NULL DEFAULT '',
  `status` VARCHAR(50) NULL DEFAULT 'pending',
  `total_fee` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `payment_status` VARCHAR(50) NULL DEFAULT 'unpaid',
  `is_deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` VARCHAR(100) NULL,
  `updated_at` VARCHAR(100) NULL,
  `data` JSON NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_lutech_tickets_deleted_created` (`is_deleted`, `created_at`),
  KEY `idx_lutech_tickets_phone` (`customer_phone`),
  KEY `idx_lutech_tickets_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Direct Workshop Transactions (POS / Cashflow)
CREATE TABLE IF NOT EXISTS `lutech_direct_transactions` (
  `id` VARCHAR(64) NOT NULL,
  `type` VARCHAR(32) NOT NULL DEFAULT 'income',
  `category` VARCHAR(64) NOT NULL DEFAULT 'consumable',
  `title` VARCHAR(255) NOT NULL,
  `amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `payment_method` VARCHAR(50) NOT NULL DEFAULT 'cash',
  `customer_name` VARCHAR(255) NULL,
  `related_ticket_id` VARCHAR(64) NULL,
  `received_by` VARCHAR(255) NULL,
  `created_at` VARCHAR(100) NULL,
  `data` JSON NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_lutech_tx_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Technicians Directory
CREATE TABLE IF NOT EXISTS `lutech_technicians` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(255) NOT NULL DEFAULT '',
  `role` VARCHAR(100) NULL DEFAULT '',
  `phone` VARCHAR(50) NULL DEFAULT '',
  `data` JSON NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Service Catalog & Pricing
CREATE TABLE IF NOT EXISTS `lutech_services` (
  `id` VARCHAR(64) NOT NULL,
  `title` VARCHAR(255) NOT NULL DEFAULT '',
  `category` VARCHAR(100) NULL DEFAULT '',
  `starting_price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `data` JSON NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Repair Portfolios & Showcase
CREATE TABLE IF NOT EXISTS `lutech_portfolios` (
  `id` VARCHAR(64) NOT NULL,
  `title` VARCHAR(255) NOT NULL DEFAULT '',
  `category` VARCHAR(100) NULL DEFAULT '',
  `device_model` VARCHAR(255) NULL DEFAULT '',
  `date` VARCHAR(50) NULL DEFAULT '',
  `featured` TINYINT(1) NOT NULL DEFAULT 0,
  `data` JSON NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_lutech_portfolios_date` (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Frequently Asked Questions (FAQ)
CREATE TABLE IF NOT EXISTS `lutech_faqs` (
  `id` VARCHAR(64) NOT NULL,
  `category` VARCHAR(100) NULL DEFAULT '',
  `order_num` INT NOT NULL DEFAULT 0,
  `data` JSON NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_lutech_faqs_order` (`order_num`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Project Inquiries (Lutech IoT & Lutech Code)
CREATE TABLE IF NOT EXISTS `lutech_project_inquiries` (
  `id` VARCHAR(64) NOT NULL,
  `division` VARCHAR(16) NOT NULL DEFAULT 'iot',
  `customer_name` VARCHAR(255) NOT NULL,
  `customer_phone` VARCHAR(64) NOT NULL,
  `project_title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(128) NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'new',
  `created_at` VARCHAR(100) NULL,
  `updated_at` VARCHAR(100) NULL,
  `data` JSON NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_lutech_inquiries_created` (`created_at`),
  KEY `idx_lutech_inquiries_division` (`division`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
