-- ============================================================
-- Rentora  –  V2  –  Host Profiles + Addresses
-- ============================================================

-- ── addresses ────────────────────────────────────────────────
-- Reusable address table linked to users (like Amazon/Flipkart)
-- A user can have multiple addresses; one can be marked default.
CREATE TABLE IF NOT EXISTS addresses (
                                         id              BIGINT AUTO_INCREMENT PRIMARY KEY,
                                         user_id         BIGINT       NOT NULL,
                                         address_line1   VARCHAR(255) NOT NULL,
    address_line2   VARCHAR(255),
    city            VARCHAR(100) NOT NULL,
    state           VARCHAR(100) NOT NULL,
    pincode         VARCHAR(20)  NOT NULL,
    country         VARCHAR(100) NOT NULL DEFAULT 'India',
    is_permanent    BOOLEAN      NOT NULL DEFAULT FALSE,
    is_default      BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_address_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    );

-- ── host_profiles ─────────────────────────────────────────────
-- One-to-one with users; created when a USER becomes a HOST.
CREATE TABLE IF NOT EXISTS host_profiles (
                                             id                      BIGINT AUTO_INCREMENT PRIMARY KEY,
                                             user_id                 BIGINT        NOT NULL UNIQUE,   -- one host profile per user
                                             host_type               VARCHAR(20)   NOT NULL,          -- INDIVIDUAL | BUSINESS
    host_bio                TEXT          NOT NULL,
    business_name           VARCHAR(150),                    -- only for BUSINESS hosts
    business_description    TEXT,                            -- only for BUSINESS hosts
    profile_picture_url     VARCHAR(500),                    -- Cloudinary later
    shop_front_photo_url    VARCHAR(500),                    -- Cloudinary later
    address_id              BIGINT,                          -- FK to addresses (host's registered address)
    is_verified             BOOLEAN       NOT NULL DEFAULT FALSE,
    registered_at           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_host_user    FOREIGN KEY (user_id)    REFERENCES users     (id) ON DELETE CASCADE,
    CONSTRAINT fk_host_address FOREIGN KEY (address_id) REFERENCES addresses (id) ON DELETE SET NULL
    );