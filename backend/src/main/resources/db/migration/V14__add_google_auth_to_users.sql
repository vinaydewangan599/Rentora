-- V14: Google Sign-In support (idempotent — safe to re-run)
-- Adds google_id + auth_provider columns to users, and makes the
-- password column nullable since Google-only accounts have no local password.

-- 1. Add google_id column (nullable, unique) ────────────────────────────────
SET @col_exists = (
    SELECT COUNT(*)
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
      AND table_name = 'users'
      AND column_name = 'google_id'
);

SET @add_google_id_sql = IF(
    @col_exists = 0,
    'ALTER TABLE users ADD COLUMN google_id VARCHAR(255) NULL UNIQUE',
    'SELECT 1'
);

PREPARE stmt FROM @add_google_id_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2. Add auth_provider column (existing rows default to LOCAL) ─────────────
SET @col_exists = (
    SELECT COUNT(*)
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
      AND table_name = 'users'
      AND column_name = 'auth_provider'
);

SET @add_provider_sql = IF(
    @col_exists = 0,
    'ALTER TABLE users ADD COLUMN auth_provider VARCHAR(20) NOT NULL DEFAULT ''LOCAL''',
    'SELECT 1'
);

PREPARE stmt FROM @add_provider_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 3. Make password nullable (Google-only accounts have no local password) ──
-- MODIFY COLUMN is naturally idempotent — safe to run more than once.
ALTER TABLE users MODIFY COLUMN password VARCHAR(255) NULL;