-- ============================================================
-- V4__create_listing_tables.sql
-- Creates: categories, listings, listing_images,
--          listing_unavailable_dates
-- Seeds:   17 categories matching the frontend hardcoded list
-- ============================================================

-- ── Categories ────────────────────────────────────────────────
CREATE TABLE categories (
                            id         BIGINT AUTO_INCREMENT PRIMARY KEY,
                            name       VARCHAR(100) NOT NULL,
                            slug       VARCHAR(100) NOT NULL UNIQUE,
                            icon       VARCHAR(50)  NOT NULL,
                            created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- ── Listings ──────────────────────────────────────────────────
CREATE TABLE listings (
                          id                   BIGINT         AUTO_INCREMENT PRIMARY KEY,
                          host_id              BIGINT         NOT NULL,
                          category_id          BIGINT         NOT NULL,

    -- Basic Info
                          title                VARCHAR(255)   NOT NULL,
                          description          TEXT           NOT NULL,
                          brand                VARCHAR(100),
                          model                VARCHAR(100),
                          `condition`          VARCHAR(50)    NOT NULL,
                          whats_included       TEXT,
                          specifications       TEXT,

    -- Pricing
                          price_per_day        DECIMAL(10, 2) NOT NULL,
                          security_deposit     DECIMAL(10, 2) NOT NULL,
                          cleaning_fee         DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
                          extra_day_price      DECIMAL(10, 2) NOT NULL DEFAULT 0.00,

    -- Availability
                          min_rental_duration  INT            NOT NULL DEFAULT 1,
                          max_rental_duration  INT            NOT NULL DEFAULT 30,
                          advance_notice       INT            NOT NULL DEFAULT 1,
                          instant_book         BOOLEAN        NOT NULL DEFAULT FALSE,

    -- Location
                          pickup_location      VARCHAR(500)   NOT NULL,
                          latitude             DOUBLE,
                          longitude            DOUBLE,
                          city                 VARCHAR(100),
                          state                VARCHAR(100),

    -- Settings
                          allow_self_pickup    BOOLEAN        NOT NULL DEFAULT TRUE,
                          require_verification BOOLEAN        NOT NULL DEFAULT FALSE,
                          enable_delivery      BOOLEAN        NOT NULL DEFAULT FALSE,

    -- Status
                          is_active            BOOLEAN        NOT NULL DEFAULT TRUE,
                          is_available         BOOLEAN        NOT NULL DEFAULT TRUE,

    -- Timestamps
                          created_at           TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
                          updated_at           TIMESTAMP      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

                          CONSTRAINT fk_listing_host
                              FOREIGN KEY (host_id)     REFERENCES users(id)      ON DELETE CASCADE,
                          CONSTRAINT fk_listing_category
                              FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
);

-- ── Listing Images ────────────────────────────────────────────
CREATE TABLE listing_images (
                                id            BIGINT       AUTO_INCREMENT PRIMARY KEY,
                                listing_id    BIGINT       NOT NULL,
                                image_url     VARCHAR(500) NOT NULL,
                                is_primary    BOOLEAN      NOT NULL DEFAULT FALSE,
                                display_order INT          NOT NULL DEFAULT 0,
                                created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,

                                CONSTRAINT fk_image_listing
                                    FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE
);

-- ── Listing Unavailable Dates ─────────────────────────────────
-- NOTE: This is an @ElementCollection — no surrogate id column.
--       Hibernate manages this table directly via the Listing entity.
CREATE TABLE listing_unavailable_dates (
                                           listing_id BIGINT NOT NULL,
                                           `date`     DATE   NOT NULL,

                                           CONSTRAINT fk_unavail_listing
                                               FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE
);

-- ── Seed Categories ───────────────────────────────────────────
-- Matches EXACTLY the 17-item hardcoded list in:
--   Step1BasicInfo.jsx  (used by Add New Listing)
--   EditListingPage.jsx (used by Edit Listing)
-- id values are fixed so frontend categoryId mapping is stable.

INSERT INTO categories (id, name, slug, icon) VALUES
                                                  (1,  'Electronics',          'electronics',          '📱'),
                                                  (2,  'Camera & Lenses',      'camera-lenses',        '📷'),
                                                  (3,  'Vehicles',             'vehicles',             '🚗'),
                                                  (4,  'Bikes & Cycles',       'bikes-cycles',         '🚲'),
                                                  (5,  'Furniture',            'furniture',            '🛋️'),
                                                  (6,  'Sports & Fitness',     'sports-fitness',       '⚽'),
                                                  (7,  'Tools & Equipment',    'tools-equipment',      '🔧'),
                                                  (8,  'Books & Study',        'books-study',          '📚'),
                                                  (9,  'Clothing & Fashion',   'clothing-fashion',     '👗'),
                                                  (10, 'Music & Instruments',  'music-instruments',    '🎸'),
                                                  (11, 'Home Appliances',      'home-appliances',      '🏠'),
                                                  (12, 'Kids & Baby',          'kids-baby',            '🧸'),
                                                  (13, 'Gaming',               'gaming',               '🎮'),
                                                  (14, 'Party & Events',       'party-events',         '🎉'),
                                                  (15, 'Drones',               'drones',               '🛸'),
                                                  (16, 'Outdoor & Camping',    'outdoor-camping',      '⛺'),
                                                  (17, 'Other',                'other',                '📦');