-- V13: geocode_cache table (idempotent — safe to re-run)
-- Caches Nominatim forward/reverse geocoding results. Required per
-- Nominatim's usage policy (no heavy repeated querying of the same
-- location) and just good practice — "Bangalore" or a renter's GPS
-- coordinates get looked up constantly and rarely change.
SET @table_exists = (
    SELECT COUNT(*)
    FROM information_schema.tables
    WHERE table_schema = DATABASE()
      AND table_name = 'geocode_cache'
);

SET @create_table_sql = IF(
    @table_exists = 0,
    'CREATE TABLE geocode_cache (
        id            BIGINT AUTO_INCREMENT PRIMARY KEY,
        query_key     VARCHAR(255) NOT NULL,
        query_type    VARCHAR(20)  NOT NULL,
        latitude      DOUBLE NOT NULL,
        longitude     DOUBLE NOT NULL,
        display_name  VARCHAR(500),
        city          VARCHAR(150),
        state         VARCHAR(150),
        created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        expires_at    DATETIME NOT NULL,
        CONSTRAINT uq_geocode_query UNIQUE (query_key, query_type)
    )',
    'SELECT 1'
);

PREPARE stmt FROM @create_table_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;