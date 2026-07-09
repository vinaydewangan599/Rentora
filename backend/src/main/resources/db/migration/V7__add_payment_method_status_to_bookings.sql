-- V7__add_payment_method_status_to_bookings.sql

-- COD vs ONLINE, and PAID vs PAID_ON_DELIVERY. Added as a new migration
-- rather than editing V5 in place, since V5 has already run against the
-- database — editing an applied migration causes a Flyway checksum
-- mismatch on next startup.
--
-- DEFAULT 'COD' / 'PAID_ON_DELIVERY' on the new NOT NULL columns is only
-- there to satisfy MySQL for any pre-existing rows (test bookings created
-- before this migration). Every booking created from this point forward
-- always sets these explicitly in BookingService — see createCodBooking()
-- and RazorpayService.verifyPayment() — so the default is a backfill
-- convenience, not a real ongoing default.
ALTER TABLE bookings
    ADD COLUMN payment_method VARCHAR(20) NOT NULL DEFAULT 'COD',
    ADD COLUMN payment_status VARCHAR(20) NOT NULL DEFAULT 'PAID_ON_DELIVERY';