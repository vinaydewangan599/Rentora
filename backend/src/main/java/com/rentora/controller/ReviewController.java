package com.rentora.controller;

import com.rentora.dto.response.ApiResponse;
import com.rentora.dto.response.ReviewResponse;
import com.rentora.dto.request.CreateReviewRequest;
import com.rentora.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    /** Renter submits a review for a completed booking. */
    @PostMapping("/api/v1/reviews")
    public ResponseEntity<ApiResponse<ReviewResponse>> createReview(
            @Valid @RequestBody CreateReviewRequest request,
            Authentication authentication
    ) {
        ReviewResponse response = reviewService.createReview(request, authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Review submitted", response));
    }

    /**
     * Public — anyone viewing a listing should see its reviews, same as
     * the listing detail itself being public.
     */
    @GetMapping("/api/v1/listings/{listingId}/reviews")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getReviewsForListing(
            @PathVariable Long listingId
    ) {
        return ResponseEntity.ok(ApiResponse.success("Reviews retrieved", reviewService.getReviewsForListing(listingId)));
    }

    /**
     * Used by BookingDetailPage to check whether this booking already
     * has a review before showing the form. Auth-protected since this
     * is keyed by booking, not listing — same access boundary as the
     * booking itself, not a public lookup.
     */
    @GetMapping("/api/v1/reviews/by-booking/{bookingId}")
    public ResponseEntity<ApiResponse<ReviewResponse>> getReviewForBooking(
            @PathVariable Long bookingId
    ) {
        return ResponseEntity.ok(ApiResponse.success("Review lookup complete", reviewService.getReviewForBooking(bookingId)));
    }

    /**
     * Host-management view — ReviewsRatingsPage.jsx. Verifies the
     * listing belongs to the authenticated host before returning its
     * reviews (see ReviewService.getReviewsForHostListing). This is
     * deliberately a separate route from the public
     * /listings/{id}/reviews above, even though the underlying data is
     * the same — keeps the host-management access pattern distinct
     * from the public-read one, so the public endpoint's contract never
     * has to change if host-only fields are added here later.
     */
    @GetMapping("/api/v1/host/listings/{listingId}/reviews")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getReviewsForHostListing(
            @PathVariable Long listingId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(ApiResponse.success("Reviews retrieved", reviewService.getReviewsForHostListing(listingId, authentication)));
    }
}