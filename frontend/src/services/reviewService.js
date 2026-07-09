// src/services/reviewService.js
import api from './api'

const reviewService = {

  // ── Submit a review for a completed booking ───────────────
  // BookingDetailPage.jsx — shown only when booking.status === 'COMPLETED'
  // and the renter hasn't already reviewed it.
  createReview: async (data) => {
    const res = await api.post('/reviews', data)
    return res.data.data
  },

  // ── Get all reviews for a listing (public) ────────────────
  // ListingDetailPage.jsx — replaces MOCK_RATING/MOCK_REVIEW_COUNT block
  getReviewsForListing: async (listingId) => {
    const res = await api.get(`/listings/${listingId}/reviews`)
    return res.data.data
  },

  // ── Check if a booking already has a review ───────────────
  // BookingDetailPage.jsx — decides whether to show ReviewForm or the
  // already-submitted review. Returns null if no review exists yet.
  getReviewForBooking: async (bookingId) => {
    const res = await api.get(`/reviews/by-booking/${bookingId}`)
    return res.data.data
  },

  // ── Get reviews for one of the HOST's own listings ────────
  // ReviewsRatingsPage.jsx — host-management view, ownership-checked
  // server-side. Distinct from getReviewsForListing (public).
  getReviewsForHostListing: async (listingId) => {
    const res = await api.get(`/host/listings/${listingId}/reviews`)
    return res.data.data
  },
}

export default reviewService