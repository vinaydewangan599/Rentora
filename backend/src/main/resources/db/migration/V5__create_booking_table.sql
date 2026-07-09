-- V5__create_booking_table.sql

CREATE TABLE bookings (
                          id                              BIGINT AUTO_INCREMENT PRIMARY KEY,

                          listing_id                      BIGINT NOT NULL,
                          renter_id                       BIGINT NOT NULL,

                          check_in_date                   DATE NOT NULL,
                          check_out_date                  DATE NOT NULL,
                          pickup_time                     VARCHAR(20) NOT NULL,
                          dropoff_time                    VARCHAR(20) NOT NULL,

    -- Renter snapshot
                          renter_full_name                VARCHAR(255) NOT NULL,
                          renter_email                    VARCHAR(255) NOT NULL,
                          renter_phone                    VARCHAR(30) NOT NULL,

    -- License snapshot (nullable — vehicle/bike categories only)
                          license_number                  VARCHAR(100),
                          license_validity                DATE,
                          renter_dob                      DATE,
                          license_image_url               VARCHAR(1000),

    -- Delivery
                          delivery_method                 VARCHAR(20) NOT NULL,
                          delivery_address                VARCHAR(500),
                          delivery_charge                 DECIMAL(10,2) NOT NULL DEFAULT 0.00,

                          additional_info                 VARCHAR(200),

    -- Price snapshot
                          price_per_day_at_booking        DECIMAL(10,2) NOT NULL,
                          subtotal                        DECIMAL(10,2) NOT NULL,
                          service_fee                     DECIMAL(10,2) NOT NULL,
                          security_deposit                DECIMAL(10,2) NOT NULL DEFAULT 0.00,
                          coupon_code                     VARCHAR(50),
                          discount_amount                 DECIMAL(10,2) NOT NULL DEFAULT 0.00,
                          total_amount                    DECIMAL(10,2) NOT NULL,

                          status                          VARCHAR(20) NOT NULL,
                          requires_host_verification      BOOLEAN NOT NULL DEFAULT FALSE,

                          created_at                      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                          updated_at                      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

                          CONSTRAINT fk_bookings_listing FOREIGN KEY (listing_id) REFERENCES listings(id),
                          CONSTRAINT fk_bookings_renter  FOREIGN KEY (renter_id)  REFERENCES users(id)
);

-- Overlap-detection and "my bookings" / "host's bookings" queries both
-- filter heavily on these — index them up front rather than waiting for
-- a slow-query discovery later.
CREATE INDEX idx_bookings_listing_id ON bookings(listing_id);
CREATE INDEX idx_bookings_renter_id ON bookings(renter_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_listing_dates ON bookings(listing_id, check_in_date, check_out_date);