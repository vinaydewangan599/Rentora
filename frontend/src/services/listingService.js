// src/services/listingService.js
import api from './api'

const listingService = {

  // ── Create listing (HOST only) ───────────────────────────
  // Step4Review.jsx calls this on Publish Listing
  createListing: async (data) => {
    const res = await api.post('/listings', data)
    return res.data.data
  },

  // ── Update listing (HOST only, own listing) ──────────────
  // EditListingPage.jsx calls this on Save Changes
  updateListing: async (id, data) => {
    const res = await api.put(`/listings/${id}`, data)
    return res.data.data
  },

  // ── Get host's own listings (active + inactive) ─────────
  // MyListingsPage.jsx — replaces dummyListings
  getMyListings: async () => {
    const res = await api.get('/listings/my-listings')
    return res.data.data
  },

  // ── Get single listing owned by host (for editing) ──────
  // EditListingPage.jsx — loads form data on mount
  getMyListingById: async (id) => {
    const res = await api.get(`/listings/my-listings/${id}`)
    return res.data.data
  },

  // ── Toggle availability (HOST only, own listing) ─────────
  // MyListingsPage.jsx — "Pause Listing" / "Activate Listing"
  toggleAvailability: async (id) => {
    const res = await api.patch(`/listings/${id}/toggle-availability`)
    return res.data.data
  },

  // ── Delete listing (HOST only, own listing — soft delete) ─
  // MyListingsPage.jsx — "Delete" menu option
  deleteListing: async (id) => {
    const res = await api.delete(`/listings/${id}`)
    return res.data
  },

  // ── Browse all listings (public, paginated + filterable) ─
  // BrowsePage.jsx
  getAllListings: async (params = {}) => {
    const res = await api.get('/listings', { params })
    return res.data.data
  },

  // ── Get single listing by ID (public) ────────────────────
  getListingById: async (id) => {
    const res = await api.get(`/listings/${id}`)
    return res.data.data
  },

  // ── Get all categories (public) ──────────────────────────
  // Step1BasicInfo.jsx, EditListingPage.jsx — replaces hardcoded CATEGORIES array
  getCategories: async () => {
    const res = await api.get('/categories')
    return res.data.data
  },
}

export default listingService