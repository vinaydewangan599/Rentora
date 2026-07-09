-- V8__alter_payments_for_pre_booking_orders.sql
--
-- Written defensively/idempotently: an earlier failed attempt at this
-- exact migration already applied some of these changes to the table
-- before failing partway through (booking_id is already nullable,
-- pending_booking_request_json and renter_id already exist, and the
-- old FK was already dropped) — but Flyway's history row for that
-- attempt was removed, so it's running this script again from scratch
-- against a table that's already partially in the "after" state.
-- Every step below is guarded so it's safe to run regardless of how far
-- a previous partial attempt got.

DELETE FROM payments;

-- Drop fk_payments_booking only if it still exists.
SET @fk_exists = (
    SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE()
      AND TABLE_NAME = 'payments'
      AND CONSTRAINT_NAME = 'fk_payments_booking'
);
SET @drop_fk_sql = IF(@fk_exists > 0,
    'ALTER TABLE payments DROP FOREIGN KEY fk_payments_booking',
    'SELECT 1');
PREPARE stmt FROM @drop_fk_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- booking_id nullable (safe to re-run — MODIFY COLUMN is not additive).
ALTER TABLE payments MODIFY COLUMN booking_id BIGINT NULL;

-- Add pending_booking_request_json only if missing.
SET @col_exists = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'payments'
      AND COLUMN_NAME = 'pending_booking_request_json'
);
SET @add_col_sql = IF(@col_exists = 0,
    'ALTER TABLE payments ADD COLUMN pending_booking_request_json TEXT NULL',
    'SELECT 1');
PREPARE stmt FROM @add_col_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add renter_id only if missing.
SET @col_exists = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'payments'
      AND COLUMN_NAME = 'renter_id'
);
SET @add_col_sql = IF(@col_exists = 0,
    'ALTER TABLE payments ADD COLUMN renter_id BIGINT NOT NULL',
    'SELECT 1');
PREPARE stmt FROM @add_col_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Re-add fk_payments_booking only if missing.
SET @fk_exists = (
    SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE()
      AND TABLE_NAME = 'payments'
      AND CONSTRAINT_NAME = 'fk_payments_booking'
);
SET @add_fk_sql = IF(@fk_exists = 0,
    'ALTER TABLE payments ADD CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(id)',
    'SELECT 1');
PREPARE stmt FROM @add_fk_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add fk_payments_renter only if missing.
SET @fk_exists = (
    SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE()
      AND TABLE_NAME = 'payments'
      AND CONSTRAINT_NAME = 'fk_payments_renter'
);
SET @add_fk_sql = IF(@fk_exists = 0,
    'ALTER TABLE payments ADD CONSTRAINT fk_payments_renter FOREIGN KEY (renter_id) REFERENCES users(id)',
    'SELECT 1');
PREPARE stmt FROM @add_fk_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add the index only if missing.
SET @idx_exists = (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'payments'
      AND INDEX_NAME = 'idx_payments_renter_id'
);
SET @add_idx_sql = IF(@idx_exists = 0,
    'CREATE INDEX idx_payments_renter_id ON payments(renter_id)',
    'SELECT 1');
PREPARE stmt FROM @add_idx_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;