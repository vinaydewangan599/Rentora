-- Adds a dedicated postal/PIN code column to listings.
-- Previously the postcode was only ever embedded inside the free-text
-- pickupLocation/display_name string returned by Nominatim, never
-- stored as its own queryable field. This is required so a listing's
-- exact pickup address can be reconstructed in full (house/street/
-- locality/city/state/PIN) without re-parsing pickupLocation text.
ALTER TABLE listings
    ADD COLUMN postal_code VARCHAR(20) NULL AFTER state;