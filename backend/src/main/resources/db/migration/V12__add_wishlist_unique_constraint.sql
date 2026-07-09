-- V12: add missing unique constraint on wishlist_items (idempotent — safe to re-run)
SET @constraint_exists = (
    SELECT COUNT(*)
    FROM information_schema.table_constraints
    WHERE table_schema = DATABASE()
      AND table_name = 'wishlist_items'
      AND constraint_name = 'uq_wishlist_user_listing'
);

SET @add_constraint_sql = IF(
    @constraint_exists = 0,
    'ALTER TABLE wishlist_items ADD CONSTRAINT uq_wishlist_user_listing UNIQUE (user_id, listing_id)',
    'SELECT 1'
);

PREPARE stmt FROM @add_constraint_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;