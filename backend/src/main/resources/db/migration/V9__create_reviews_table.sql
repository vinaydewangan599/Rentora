-- V9__create_reviews_table.sql

CREATE TABLE reviews (
                         id           BIGINT AUTO_INCREMENT PRIMARY KEY,

                         booking_id   BIGINT NOT NULL UNIQUE,
                         listing_id   BIGINT NOT NULL,
                         renter_id    BIGINT NOT NULL,

                         rating       INT NOT NULL,
                         comment      TEXT,

                         created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

                         CONSTRAINT fk_reviews_booking FOREIGN KEY (booking_id) REFERENCES bookings(id),
                         CONSTRAINT fk_reviews_listing FOREIGN KEY (listing_id) REFERENCES listings(id),
                         CONSTRAINT fk_reviews_renter  FOREIGN KEY (renter_id)  REFERENCES users(id),
                         CONSTRAINT chk_reviews_rating CHECK (rating >= 1 AND rating <= 5)
);

-- Listing detail page review lists and average-rating aggregation both
-- filter on listing_id heavily.
CREATE INDEX idx_reviews_listing_id ON reviews(listing_id);