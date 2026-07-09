-- V10: Email verification tokens (for Profile Settings → change email flow)
-- Stores a pending new-email + OTP until the user verifies it.
-- Idempotent: safe to re-run if a prior attempt at this migration failed
-- partway through, per project convention (information_schema guard).

SET @table_exists = (
    SELECT COUNT(*)
    FROM information_schema.tables
    WHERE table_schema = DATABASE()
      AND table_name = 'email_verification_tokens'
);

SET @create_table_sql = IF(
    @table_exists = 0,
    'CREATE TABLE email_verification_tokens (
        id          BIGINT AUTO_INCREMENT PRIMARY KEY,
        user_id     BIGINT NOT NULL,
        new_email   VARCHAR(150) NOT NULL,
        otp_code    VARCHAR(10) NOT NULL,
        expiry_date DATETIME NOT NULL,
        used        BOOLEAN NOT NULL DEFAULT FALSE,
        created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_evt_user FOREIGN KEY (user_id) REFERENCES users(id)
    )',
    'SELECT 1'
);

PREPARE stmt FROM @create_table_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;