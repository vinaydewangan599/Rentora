package com.rentora.dto.response;

import com.rentora.model.Listing;
import com.rentora.model.ListingImage;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

@Data
public class ListingResponse {

    // ── Identity ───────────────────────────────────────────────
    private Long   id;
    private String title;
    private String description;
    private String brand;
    private String model;
    private String condition;
    private String whatsIncluded;
    private String specifications;

    // ── Category (flat fields + nested object) ─────────────────
    // Flat fields for convenience — frontend uses categoryId and categoryName
    // directly in several places without drilling into category object
    private Long   categoryId;
    private String categoryName;
    private String categoryIcon;
    private String categorySlug;

    // Full nested object — available if frontend needs it
    private CategoryResponse category;

    // ── Pricing ────────────────────────────────────────────────
    private BigDecimal pricePerDay;
    private BigDecimal securityDeposit;
    private BigDecimal cleaningFee;
    private BigDecimal extraDayPrice;

    // ── Availability ───────────────────────────────────────────
    // Field names match frontend listingSlice formData keys exactly
    private Integer          minRentalDuration;
    private Integer          maxRentalDuration;
    private Integer          advanceNotice;
    private Boolean          instantBook;
    private List<LocalDate>  unavailableDates;

    // ── Location ───────────────────────────────────────────────
    // addressId — the Saved Address this listing's pickup point is
    // linked to. Used by EditListingPage/AddressPicker to pre-select
    // the correct saved address when a host edits an existing listing.
    // Null for listings created before the Address-based flow existed.
    private Long addressId;

    // pickupLocation/city/state/postalCode remain plain denormalized
    // strings — a snapshot copied from the linked Address at save time
    // (see ListingService). Every existing consumer of this DTO keeps
    // working unchanged against these fields.
    private String pickupLocation;
    private Double latitude;
    private Double longitude;
    private String city;
    private String state;
    private String postalCode;

    // Populated ONLY when the request included the renter's
    // coordinates (see ListingService.browseListings) — null
    // otherwise. Frontend renders a "2.3 km away" badge when present,
    // hides it entirely when null. Rounded to 1 decimal place.
    private Double distanceKm;

    // ── Settings ───────────────────────────────────────────────
    private Boolean allowSelfPickup;
    private Boolean requireVerification;
    private Boolean enableDelivery;

    // ── Status ─────────────────────────────────────────────────
    private Boolean isActive;
    private Boolean isAvailable;

    // ── Images ─────────────────────────────────────────────────
    // Full image objects — MyListingsPage, EditListingPage use isPrimary + displayOrder
    private List<ListingImageResponse> images;

    // Convenience field — URL of the primary image (for ListingCard, table row thumbnail)
    private String primaryImageUrl;

    // ── Host ───────────────────────────────────────────────────
    private Long   hostId;
    private String hostName;

    // Host's profile picture — sourced from User.profilePictureUrl
    // (Cloudinary URL uploaded during Phase 1 profile setup).
    // Used by ViewListingPage's Host Information panel avatar.
    // Can be null if the host never uploaded a profile photo —
    // frontend falls back to a letter-avatar in that case.
    private String hostProfilePictureUrl;

    // Host's account creation date — used by ViewListingPage's
    // "Host Information" panel ("Member since June 2026" style display).
    // Sourced from User.createdAt — assumes User entity has a
    // @CreationTimestamp createdAt field (same pattern as Listing).
    private LocalDateTime hostMemberSince;

    // NOTE: hostEmail/hostPhone are deliberately NOT exposed here.
    // This DTO backs the PUBLIC listing detail page (GET /listings/{id}),
    // which is reachable before any booking exists — host contact info
    // must never be visible at this stage. See BookingResponse instead,
    // where hostEmail/hostPhone are populated only for a CONFIRMED/
    // ONGOING/COMPLETED booking's own renter.

    // ── Timestamps ─────────────────────────────────────────────
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // ── Stats ────────────────────────────────────────────────────
    // bookingCount is now REAL when populated via from(Listing, int) —
    // see ListingService.getListingById() (or wherever a single-listing
    // detail view is served), which should look up the count via
    // BookingRepository.countByListingIdAndStatusIn(id, [PENDING, CONFIRMED])
    // and pass it through. Call sites still using the original
    // from(Listing) overload (e.g. list/browse responses, where a
    // per-row count query would mean N+1 queries) continue to get 0 —
    // that's a deliberate, scoped tradeoff, not an oversight.
    private Integer bookingCount = 0;
    private Integer viewCount    = 0;

    // ── Reviews — replaces the frontend's MOCK_RATING/MOCK_REVIEW_COUNT.
    // averageRating is null (not 0) when reviewCount is 0 — a listing
    // with no reviews isn't "rated 0 stars," it's simply unrated.
    // Frontend should render "No reviews yet" when this is null, the
    // same distinction ReviewRepository.findAverageRatingByListingId()
    // already makes at the query level. ──────────────────────────────
    private Double  averageRating;
    private Integer reviewCount = 0;

    // ── Static factories ───────────────────────────────────────
    public static ListingResponse from(Listing l) {
        return from(l, 0, null, 0);
    }

    public static ListingResponse from(Listing l, int bookingCount) {
        return from(l, bookingCount, null, 0);
    }

    public static ListingResponse from(Listing l, int bookingCount, Double averageRating, int reviewCount) {
        ListingResponse r = new ListingResponse();

        // Identity
        r.setId(l.getId());
        r.setTitle(l.getTitle());
        r.setDescription(l.getDescription());
        r.setBrand(l.getBrand());
        r.setModel(l.getModel());
        r.setCondition(l.getCondition());
        r.setWhatsIncluded(l.getWhatsIncluded());
        r.setSpecifications(l.getSpecifications());

        // Category — flat convenience fields + nested object
        if (l.getCategory() != null) {
            r.setCategoryId(l.getCategory().getId());
            r.setCategoryName(l.getCategory().getName());
            r.setCategoryIcon(l.getCategory().getIcon());
            r.setCategorySlug(l.getCategory().getSlug());
            r.setCategory(CategoryResponse.from(l.getCategory()));
        }

        // Pricing
        r.setPricePerDay(l.getPricePerDay());
        r.setSecurityDeposit(l.getSecurityDeposit());
        r.setCleaningFee(l.getCleaningFee());
        r.setExtraDayPrice(l.getExtraDayPrice());

        // Availability
        r.setMinRentalDuration(l.getMinRentalDuration());
        r.setMaxRentalDuration(l.getMaxRentalDuration());
        r.setAdvanceNotice(l.getAdvanceNotice());
        r.setInstantBook(l.getInstantBook());
        // unavailableDates already reflects real bookings once
        // BookingService starts writing into Listing.unavailableDates —
        // see the note on that integration in BookingService's
        // createBooking()/cancelBooking() flow. No change needed here;
        // this DTO has always read it directly off the entity.
        r.setUnavailableDates(
                l.getUnavailableDates() != null
                        ? l.getUnavailableDates()
                        : Collections.emptyList()
        );

        // Location
        if (l.getAddress() != null) {
            r.setAddressId(l.getAddress().getId());
        }
        r.setPickupLocation(l.getPickupLocation());
        r.setLatitude(l.getLatitude());
        r.setLongitude(l.getLongitude());
        r.setCity(l.getCity());
        r.setState(l.getState());
        r.setPostalCode(l.getPostalCode());
        // distanceKm is deliberately NOT set here — it depends on the
        // renter's coordinates, which this static factory has no
        // knowledge of. ListingService sets it explicitly afterward
        // (via the plain Lombok setter) only when coordinates were
        // actually supplied on the request.

        // Settings
        r.setAllowSelfPickup(l.getAllowSelfPickup());
        r.setRequireVerification(l.getRequireVerification());
        r.setEnableDelivery(l.getEnableDelivery());

        // Status
        r.setIsActive(l.getIsActive());
        r.setIsAvailable(l.getIsAvailable());

        // Timestamps
        r.setCreatedAt(l.getCreatedAt());
        r.setUpdatedAt(l.getUpdatedAt());

        // Host
        if (l.getHost() != null) {
            r.setHostId(l.getHost().getId());
            r.setHostName(l.getHost().getFullName());
            r.setHostProfilePictureUrl(l.getHost().getProfilePictureUrl());
            r.setHostMemberSince(l.getHost().getCreatedAt());
        }

        // Images — full objects ordered by displayOrder (JPA @OrderBy handles this)
        if (l.getImages() != null && !l.getImages().isEmpty()) {
            r.setImages(
                    l.getImages().stream()
                            .map(ListingImageResponse::from)
                            .toList()
            );

            // Primary image URL — first image flagged isPrimary
            l.getImages().stream()
                    .filter(ListingImage::getIsPrimary)
                    .findFirst()
                    .ifPresentOrElse(
                            img -> r.setPrimaryImageUrl(img.getImageUrl()),
                            // Fallback: use first image if none flagged
                            () -> r.setPrimaryImageUrl(l.getImages().get(0).getImageUrl())
                    );
        } else {
            r.setImages(Collections.emptyList());
        }

        // Stats
        r.setBookingCount(bookingCount);
        r.setViewCount(0); // view tracking is a separate, unbuilt feature — unrelated to this change
        r.setAverageRating(averageRating);
        r.setReviewCount(reviewCount);

        return r;
    }
}