package com.rentora.service;

import com.rentora.dto.request.CreateListingRequest;
import com.rentora.dto.request.UpdateListingRequest;
import com.rentora.dto.response.ListingResponse;
import com.rentora.dto.response.PagedResponse;
import com.rentora.exception.BadRequestException;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.model.*;
import com.rentora.repository.*;
import com.rentora.repository.ListingRepository.IdDistanceProjection;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ListingService {

    private final ListingRepository      listingRepository;
    private final ListingImageRepository listingImageRepository;
    private final CategoryRepository     categoryRepository;
    private final UserRepository         userRepository;
    private final ReviewRepository       reviewRepository;
    private final BookingRepository      bookingRepository;
    private final AddressRepository      addressRepository;

    // Configurable default search radius for location-based browsing
    // (Browse page "Use Current Location" / saved location). Override
    // per-request via the optional radiusKm query param — see
    // ListingController.browseListings.
    @Value("${app.listing.default-radius-km:25}")
    private double defaultRadiusKm;

    // ── CREATE ─────────────────────────────────────────────────
    // Called by POST /api/v1/listings (HOST only)
    // Step4Review dispatches createListing() after all 4 steps are complete
    @Transactional
    public ListingResponse createListing(CreateListingRequest req, Long userId) {

        // Fetch host user
        User host = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Fetch category — validates categoryId sent by frontend
        Category category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Category not found with id: " + req.getCategoryId()));

        // Resolve the host's selected Saved Address — ownership-checked
        // so a host can never point a listing at another user's address.
        Address address = loadOwnedAddress(req.getAddressId(), host);

        // Build listing entity — field names match the rewritten Listing model
        Listing listing = Listing.builder()
                .host(host)
                .category(category)
                .address(address)
                .title(req.getTitle())
                .description(req.getDescription())
                .brand(req.getBrand())
                .model(req.getModel())
                .condition(req.getCondition())
                .whatsIncluded(req.getWhatsIncluded())
                .specifications(req.getSpecifications())
                .pricePerDay(req.getPricePerDay())
                .securityDeposit(req.getSecurityDeposit())
                .cleaningFee(req.getCleaningFee() != null
                        ? req.getCleaningFee() : BigDecimal.ZERO)
                .extraDayPrice(req.getExtraDayPrice() != null
                        ? req.getExtraDayPrice() : BigDecimal.ZERO)
                .minRentalDuration(req.getMinRentalDuration())
                .maxRentalDuration(req.getMaxRentalDuration())
                .advanceNotice(req.getAdvanceNotice())
                .instantBook(req.getInstantBook() != null && req.getInstantBook())
                .unavailableDates(req.getUnavailableDates() != null
                        ? req.getUnavailableDates() : new ArrayList<>())
                // Denormalized display snapshot, copied from the address —
                // see buildPickupLocationString() below.
                .pickupLocation(buildPickupLocationString(address))
                .city(address.getCity())
                .state(address.getState())
                .postalCode(address.getPincode())
                // Exact GPS pin — independent of the address, from
                // geolocation/pin-drag on the frontend.
                .latitude(req.getLatitude())
                .longitude(req.getLongitude())
                .allowSelfPickup(req.getAllowSelfPickup() != null
                        ? req.getAllowSelfPickup() : Boolean.TRUE)
                .requireVerification(req.getRequireVerification() != null
                        ? req.getRequireVerification() : Boolean.FALSE)
                .enableDelivery(req.getEnableDelivery() != null
                        ? req.getEnableDelivery() : Boolean.FALSE)
                .isActive(true)
                .isAvailable(true)
                .build();

        Listing saved = listingRepository.save(listing);

        // Save images — Cloudinary URLs already uploaded by frontend
        saveImages(saved, req.getImageUrls(), req.getPrimaryImageIndex());

        // Re-fetch with images loaded to build response
        Listing withImages = listingRepository.findById(saved.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found after save"));

        log.info("Listing created: id={} title={} host={}", saved.getId(), saved.getTitle(), userId);
        return ListingResponse.from(withImages);
    }

    // ── UPDATE ─────────────────────────────────────────────────
    // Called by PUT /api/v1/listings/{id} (HOST only, own listing)
    // EditListingPage calls listingService.updateListing(id, form)
    @Transactional
    public ListingResponse updateListing(Long listingId, UpdateListingRequest req, Long userId) {

        // findByIdAndHostId verifies ownership in one query
        Listing listing = listingRepository.findByIdAndHostId(listingId, userId)
                .orElseThrow(() -> new BadRequestException(
                        "Listing not found or you do not own this listing"));

        // Update category if changed
        if (!listing.getCategory().getId().equals(req.getCategoryId())) {
            Category category = categoryRepository.findById(req.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Category not found with id: " + req.getCategoryId()));
            listing.setCategory(category);
        }

        // Update all fields
        listing.setTitle(req.getTitle());
        listing.setDescription(req.getDescription());
        listing.setBrand(req.getBrand());
        listing.setModel(req.getModel());
        listing.setCondition(req.getCondition());
        listing.setWhatsIncluded(req.getWhatsIncluded());
        listing.setSpecifications(req.getSpecifications());

        listing.setPricePerDay(req.getPricePerDay());
        listing.setSecurityDeposit(req.getSecurityDeposit());
        listing.setCleaningFee(req.getCleaningFee() != null
                ? req.getCleaningFee() : BigDecimal.ZERO);
        listing.setExtraDayPrice(req.getExtraDayPrice() != null
                ? req.getExtraDayPrice() : BigDecimal.ZERO);

        listing.setMinRentalDuration(req.getMinRentalDuration());
        listing.setMaxRentalDuration(req.getMaxRentalDuration());
        listing.setAdvanceNotice(req.getAdvanceNotice());
        listing.setInstantBook(req.getInstantBook() != null && req.getInstantBook());
        listing.setUnavailableDates(req.getUnavailableDates() != null
                ? req.getUnavailableDates() : new ArrayList<>());

        // Re-resolve the address every save (not just when it "changed")
        // — cheap single lookup, and guarantees the denormalized display
        // fields below can never drift out of sync with whichever
        // address is actually linked.
        User host = listing.getHost();
        Address address = loadOwnedAddress(req.getAddressId(), host);
        listing.setAddress(address);
        listing.setPickupLocation(buildPickupLocationString(address));
        listing.setCity(address.getCity());
        listing.setState(address.getState());
        listing.setPostalCode(address.getPincode());

        listing.setLatitude(req.getLatitude());
        listing.setLongitude(req.getLongitude());

        listing.setAllowSelfPickup(req.getAllowSelfPickup() != null
                ? req.getAllowSelfPickup() : Boolean.TRUE);
        listing.setRequireVerification(req.getRequireVerification() != null
                ? req.getRequireVerification() : Boolean.FALSE);
        listing.setEnableDelivery(req.getEnableDelivery() != null
                ? req.getEnableDelivery() : Boolean.FALSE);

        listingRepository.save(listing);

        // Replace images only if new imageUrls provided
        // If frontend sends empty/null list, keep existing images
        if (req.getImageUrls() != null && !req.getImageUrls().isEmpty()) {
            listingImageRepository.deleteByListingId(listingId);
            saveImages(listing, req.getImageUrls(), req.getPrimaryImageIndex());
        }

        // Re-fetch to get updated images in response
        Listing updated = listingRepository.findById(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found after update"));

        log.info("Listing updated: id={} host={}", listingId, userId);
        return ListingResponse.from(updated);
    }

    // ── GET MY LISTINGS ────────────────────────────────────────
    public List<ListingResponse> getMyListings(Long userId) {
        List<Listing> myListings = listingRepository.findByHostId(userId);

        List<Long> listingIds = myListings.stream().map(Listing::getId).toList();
        Map<Long, Object[]> ratingsByListingId = listingIds.isEmpty()
                ? Collections.emptyMap()
                : reviewRepository.findRatingAggregatesByListingIds(listingIds).stream()
                  .collect(Collectors.toMap(
                          row -> (Long) row[0],
                          row -> row,
                          (a, b) -> a));

        return myListings.stream()
                .map(listing -> {
                    Object[] agg = ratingsByListingId.get(listing.getId());
                    Double avgRating = agg != null ? (Double) agg[1] : null;
                    int reviewCount = agg != null ? ((Long) agg[2]).intValue() : 0;
                    return ListingResponse.from(listing, 0, avgRating, reviewCount);
                })
                .toList();
    }

    // ── GET MY LISTING BY ID ───────────────────────────────────
    public ListingResponse getMyListingById(Long listingId, Long userId) {
        Listing listing = listingRepository.findByIdAndHostId(listingId, userId)
                .orElseThrow(() -> new BadRequestException(
                        "Listing not found or you do not own this listing"));
        return ListingResponse.from(listing);
    }

    // ── GET BY ID (PUBLIC) ─────────────────────────────────────
    public ListingResponse getListingById(Long id) {
        Listing listing = listingRepository.findByIdAndIsActiveTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Listing not found with id: " + id));

        Double averageRating = reviewRepository.findAverageRatingByListingId(id);
        int reviewCount = (int) reviewRepository.countByListingId(id);
        int bookingCount = (int) bookingRepository.countByListingIdAndStatusIn(
                id, List.of(Booking.BookingStatus.PENDING, Booking.BookingStatus.CONFIRMED));

        return ListingResponse.from(listing, bookingCount, averageRating, reviewCount);
    }

    // ── TOGGLE AVAILABILITY ────────────────────────────────────
    @Transactional
    public ListingResponse toggleAvailability(Long listingId, Long userId) {
        Listing listing = listingRepository.findByIdAndHostId(listingId, userId)
                .orElseThrow(() -> new BadRequestException(
                        "Listing not found or you do not own this listing"));

        listing.setIsAvailable(!listing.getIsAvailable());
        listingRepository.save(listing);

        log.info("Listing availability toggled: id={} isAvailable={}", listingId, listing.getIsAvailable());
        return ListingResponse.from(listing);
    }

    // ── DELETE (SOFT DELETE) ───────────────────────────────────
    @Transactional
    public void deleteListing(Long listingId, Long userId) {
        Listing listing = listingRepository.findByIdAndHostId(listingId, userId)
                .orElseThrow(() -> new BadRequestException(
                        "Listing not found or you do not own this listing"));

        listing.setIsActive(false);
        listingRepository.save(listing);

        log.info("Listing soft-deleted: id={} host={}", listingId, userId);
    }

    // ── BROWSE WITH FILTERS (PUBLIC) ───────────────────────────
    // lat/lng/radiusKm are optional. Behavior:
    //   - lat AND lng present -> MANDATORY radius-filtered browsing
    //     (browseNearby below). This is what actually fixes "listings
    //     from hundreds of km away showing up" — the renter's known
    //     location always constrains results to nearby listings only,
    //     the same way Swiggy/Zomato/Uber/Airbnb behave. sortBy still
    //     controls ordering WITHIN that radius (nearest/price_asc/
    //     price_desc — see ListingRepository's CASE-based ORDER BY).
    //   - lat/lng absent -> existing unfiltered/uncapped browse,
    //     unchanged (renter has no known location yet, e.g. first
    //     visit before the location modal resolves).
    // radiusKm, if not supplied by the frontend, falls back to
    // app.listing.default-radius-km (see the @Value field above).
    public PagedResponse<ListingResponse> browseListings(
            Long       categoryId,
            String     search,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String     city,
            Double     lat,
            Double     lng,
            Double     radiusKm,
            int        page,
            int        size,
            String     sortBy) {

        String  searchParam = (search != null && !search.isBlank()) ? search.trim() : null;
        String  cityParam   = (city   != null && !city.isBlank())   ? city.trim()   : null;

        boolean locationFilterRequested = lat != null && lng != null;

        if (locationFilterRequested) {
            double effectiveRadiusKm = (radiusKm != null && radiusKm > 0) ? radiusKm : defaultRadiusKm;
            return browseNearby(categoryId, searchParam, minPrice, maxPrice, cityParam,
                    lat, lng, effectiveRadiusKm, sortBy, page, size);
        }

        Sort sort = switch (sortBy != null ? sortBy.toLowerCase() : "newest") {
            case "price_asc"  -> Sort.by("pricePerDay").ascending();
            case "price_desc" -> Sort.by("pricePerDay").descending();
            default           -> Sort.by("createdAt").descending();  // newest
        };

        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Listing> listingPage = listingRepository
                .findWithFilters(categoryId, searchParam, minPrice, maxPrice, cityParam, pageable);

        List<Long> listingIds = listingPage.getContent().stream().map(Listing::getId).toList();

        Map<Long, Object[]> ratingsByListingId = listingIds.isEmpty()
                ? Collections.emptyMap()
                : reviewRepository.findRatingAggregatesByListingIds(listingIds).stream()
                  .collect(Collectors.toMap(
                          row -> (Long) row[0],
                          row -> row,
                          (a, b) -> a));

        Page<ListingResponse> result = listingPage.map(listing -> {
            Object[] agg = ratingsByListingId.get(listing.getId());
            Double avgRating = agg != null ? (Double) agg[1] : null;
            int reviewCount = agg != null ? ((Long) agg[2]).intValue() : 0;
            return ListingResponse.from(listing, 0, avgRating, reviewCount);
        });

        return PagedResponse.from(result);
    }

    // ── Radius-filtered browsing (DB-filtered, DB-sorted, DB-paginated) ─
    private PagedResponse<ListingResponse> browseNearby(
            Long categoryId, String search, BigDecimal minPrice, BigDecimal maxPrice,
            String city, double lat, double lng, double radiusKm, String sortBy,
            int page, int size) {

        Pageable pageable = PageRequest.of(page, size); // no Sort object — query already orders via CASE expressions

        Page<IdDistanceProjection> idPage = listingRepository.findNearbyIdsWithDistance(
                categoryId, search, minPrice, maxPrice, city, lat, lng, radiusKm, sortBy, pageable);

        List<Long> orderedIds = idPage.getContent().stream()
                .map(IdDistanceProjection::getListingId)
                .toList();

        if (orderedIds.isEmpty()) {
            return PagedResponse.from(new PageImpl<ListingResponse>(List.of(), pageable, 0));
        }

        Map<Long, Double> distanceById = idPage.getContent().stream()
                .collect(Collectors.toMap(IdDistanceProjection::getListingId, IdDistanceProjection::getDistanceKm));

        List<Listing> listings = listingRepository.findByIdInWithDetails(orderedIds);
        Map<Long, Listing> listingById = listings.stream()
                .collect(Collectors.toMap(Listing::getId, l -> l));

        Map<Long, Object[]> ratingsByListingId = reviewRepository.findRatingAggregatesByListingIds(orderedIds).stream()
                .collect(Collectors.toMap(
                        row -> (Long) row[0],
                        row -> row,
                        (a, b) -> a));

        List<ListingResponse> content = orderedIds.stream()
                .map(id -> {
                    Listing listing = listingById.get(id);
                    if (listing == null) return null; // defensive — shouldn't happen
                    Object[] agg = ratingsByListingId.get(id);
                    Double avgRating = agg != null ? (Double) agg[1] : null;
                    int reviewCount = agg != null ? ((Long) agg[2]).intValue() : 0;
                    ListingResponse response = ListingResponse.from(listing, 0, avgRating, reviewCount);
                    response.setDistanceKm(roundToOneDecimal(distanceById.get(id)));
                    return response;
                })
                .filter(Objects::nonNull)
                .toList();

        Page<ListingResponse> resultPage = new PageImpl<>(content, pageable, idPage.getTotalElements());
        return PagedResponse.from(resultPage);
    }

    // ── PRIVATE HELPERS ─────────────────────────────────────────

    /**
     * Ownership-checked address lookup — a host can only attach one of
     * THEIR OWN Saved Addresses to a listing, never another user's, even
     * by guessing an ID. Reports a plain "not found" rather than a
     * separate "forbidden" message, matching the same non-confirming
     * pattern AddressService.loadOwnedAddress() already uses.
     */
    private Address loadOwnedAddress(Long addressId, User host) {
        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new BadRequestException("Selected address not found."));
        if (!address.getUser().getId().equals(host.getId())) {
            throw new BadRequestException("Selected address not found.");
        }
        return address;
    }

    /**
     * Builds the denormalized display string stored in
     * Listing.pickupLocation from a Saved Address — mirrors the same
     * "line1, line2, city, state pincode, country" shape
     * SavedAddressesPage.jsx already renders, so a renter sees a
     * consistent format whether they're looking at their own saved
     * addresses or a listing's pickup location.
     */
    private String buildPickupLocationString(Address address) {
        StringBuilder sb = new StringBuilder();
        sb.append(address.getAddressLine1());
        if (address.getAddressLine2() != null && !address.getAddressLine2().isBlank()) {
            sb.append(", ").append(address.getAddressLine2());
        }
        sb.append(", ").append(address.getCity());
        sb.append(", ").append(address.getState());
        sb.append(" ").append(address.getPincode());
        sb.append(", ").append(address.getCountry());
        return sb.toString();
    }

    private void saveImages(Listing listing, List<String> imageUrls, Integer primaryImageIndex) {
        if (imageUrls == null || imageUrls.isEmpty()) return;

        int primaryIdx = (primaryImageIndex != null
                && primaryImageIndex >= 0
                && primaryImageIndex < imageUrls.size())
                ? primaryImageIndex : 0;

        List<ListingImage> images = new ArrayList<>();
        for (int i = 0; i < imageUrls.size(); i++) {
            images.add(ListingImage.builder()
                    .listing(listing)
                    .imageUrl(imageUrls.get(i))
                    .isPrimary(i == primaryIdx)
                    .displayOrder(i)
                    .build());
        }
        listingImageRepository.saveAll(images);
    }

    private Double roundToOneDecimal(Double value) {
        if (value == null) return null;
        return Math.round(value * 10.0) / 10.0;
    }
}