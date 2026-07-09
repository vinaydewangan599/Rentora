// src/services/bookingService.js
import api from './api'

const bookingService = {

  // ── Create booking (any authenticated user) ──────────────
  // PaymentPage.jsx calls this after Razorpay payment is verified
  // (or directly, once payment verification is wired in) on "Pay".
  createBooking: async (data) => {
    const res = await api.post('/bookings', data)
    return res.data.data
  },

  // ── Get current user's own bookings (renter side) ────────
  // MyBookingsPage.jsx
  getMyBookings: async () => {
    const res = await api.get('/bookings/my-bookings')
    return res.data.data
  },

  // ── Get a single booking by id ────────────────────────────
  // Accessible to either the renter or the listing's host.
  // BookingDetailPage.jsx, BookingSuccessPage.jsx
  getBookingById: async (id) => {
    const res = await api.get(`/bookings/${id}`)
    return res.data.data
  },

  // ── Get bookings across all of the host's listings ────────
  // ManageBookingsPage.jsx (host side)
  getHostBookings: async () => {
    const res = await api.get('/bookings/host-bookings')
    return res.data.data
  },

  // ── Host confirms a PENDING booking ───────────────────────
  // ManageBookingsPage.jsx — after reviewing license details
  // for vehicle/bike bookings
  confirmBooking: async (id) => {
    const res = await api.patch(`/bookings/${id}/confirm`)
    return res.data.data
  },

  // ── Either renter or host cancels a booking ───────────────
  // MyBookingsPage.jsx, ManageBookingsPage.jsx, BookingDetailPage.jsx
  cancelBooking: async (id) => {
    const res = await api.patch(`/bookings/${id}/cancel`)
    return res.data.data
  },
}

export default bookingService