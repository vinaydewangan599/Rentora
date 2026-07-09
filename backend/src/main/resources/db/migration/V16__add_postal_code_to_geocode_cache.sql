-- Adds postal_code to the geocode cache so cached forward/reverse
-- geocode results carry the PIN code too, not just lat/lng/display
-- name/city/state. Without this, a cache HIT would silently drop the
-- postcode Nominatim actually returned, even though a cache MISS
-- (live Nominatim call) would include it — an inconsistency that would
-- show up as "postal code sometimes missing" depending on cache state.
ALTER TABLE geocode_cache
    ADD COLUMN postal_code VARCHAR(20) NULL AFTER state;