-- V6__create_payments_table.sql

CREATE TABLE payments (
                          id                          BIGINT AUTO_INCREMENT PRIMARY KEY,

                          booking_id                  BIGINT NOT NULL,

                          razorpay_order_id           VARCHAR(100) NOT NULL,
                          razorpay_payment_id         VARCHAR(100),

                          amount                      DECIMAL(10,2) NOT NULL,
                          currency                    VARCHAR(10) NOT NULL DEFAULT 'INR',

                          status                      VARCHAR(20) NOT NULL,

                          created_at                  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                          updated_at                  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

                          CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(id)
);

CREATE INDEX idx_payments_booking_id ON payments(booking_id);
CREATE INDEX idx_payments_razorpay_order_id ON payments(razorpay_order_id);