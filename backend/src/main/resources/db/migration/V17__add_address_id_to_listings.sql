-- Links a Listing to one of the host's Saved Addresses, replacing
-- free-text/autocomplete pickup location entry. Nullable because
-- existing listings created before this change won't have one yet —
-- pickupLocation/city/state/postalCode remain as denormalized display
-- snapshot fields (copied from the Address at save time) so every
-- existing read path (ListingResponse, BookingResponse,
-- ListingDetailPage, BookingDetailPage) keeps working unchanged.
ALTER TABLE listings
    ADD COLUMN address_id BIGINT NULL AFTER postal_code,
    ADD CONSTRAINT fk_listings_address
        FOREIGN KEY (address_id) REFERENCES addresses(id)
        ON DELETE RESTRICT;