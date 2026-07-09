package com.rentora.service;

import com.rentora.dto.request.CreateReviewRequest;
import com.rentora.dto.response.ReviewResponse;
import com.rentora.exception.BadRequestException;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.model.Booking;
import com.rentora.model.Listing;
import com.rentora.model.Review;
import com.rentora.model.User;
import com.rentora.repository.BookingRepository;
import com.rentora.repository.ListingRepository;
import com.rentora.repository.ReviewRepository;
import com.rentora.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;

    @Transactional
    public ReviewResponse createReview(CreateReviewRequest request, Authentication authentication) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (!booking.getRenter().getEmail().equalsIgnoreCase(authentication.getName())) {
            throw new BadRequestException("You can only review your own bookings.");
        }

        if (!isCompleted(booking)) {
            throw new BadRequestException("You can only review a booking after it's completed.");
        }

        if (reviewRepository.existsByBookingId(booking.getId())) {
            throw new BadRequestException("You've already reviewed this booking.");
        }

        Review review = Review.builder()
                .booking(booking)
                .listing(booking.getListing())
                .renter(booking.getRenter())
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        Review saved = reviewRepository.save(review);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getReviewsForListing(Long listingId) {
        return reviewRepository.findByListingIdOrderByCreatedAtDesc(listingId)
                .stream().map(this::toResponse).toList();
    }

    /**
     * Used by BookingDetailPage to decide whether to show the
     * ReviewForm or the already-submitted review. Returns null (not a
     * 404) when no review exists yet — "no review yet" is a normal,
     * expected state for a completed booking, not an error.
     */
    @Transactional(readOnly = true)
    public ReviewResponse getReviewForBooking(Long bookingId) {
        return reviewRepository.findByBookingId(bookingId)
                .map(this::toResponse)
                .orElse(null);
    }

    /**
     * Host-scoped review lookup for ReviewsRatingsPage — same review
     * data as the public getReviewsForListing(), but with an ownership
     * check first, since this is reached through a host-management
     * route rather than a public listing page. findByIdAndHostId is the
     * same ownership-verification pattern ListingService already uses
     * elsewhere (e.g. updateListing, toggleAvailability).
     */
    @Transactional(readOnly = true)
    public List<ReviewResponse> getReviewsForHostListing(Long listingId, Authentication authentication) {
        User host = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Listing listing = listingRepository.findByIdAndHostId(listingId, host.getId())
                .orElseThrow(() -> new BadRequestException("Listing not found or you do not own this listing"));

        return reviewRepository.findByListingIdOrderByCreatedAtDesc(listing.getId())
                .stream().map(this::toResponse).toList();
    }

    /**
     * Same CONFIRMED-becomes-ONGOING/COMPLETED derivation logic as
     * BookingService.deriveDisplayStatus(), duplicated here rather than
     * imported because it's a single 3-line date comparison — pulling in
     * a cross-service dependency for this would be a heavier coupling
     * than the duplication itself. If this logic grows more complex, it
     * should move to a shared static helper both services call.
     */
    private boolean isCompleted(Booking booking) {
        if (booking.getStatus() != Booking.BookingStatus.CONFIRMED) return false;
        return !LocalDate.now().isBefore(booking.getCheckOutDate());
    }

    private ReviewResponse toResponse(Review r) {
        return ReviewResponse.builder()
                .id(r.getId())
                .bookingId(r.getBooking().getId())
                .listingId(r.getListing().getId())
                .renterId(r.getRenter().getId())
                .renterName(r.getRenter().getFullName())
                .renterProfilePictureUrl(r.getRenter().getProfilePictureUrl())
                .rating(r.getRating())
                .comment(r.getComment())
                .createdAt(r.getCreatedAt())
                .build();
    }
}