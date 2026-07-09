// src/services/geocodingService.js
import api from './api'

const geocodingService = {
  // Forward geocoding — text query -> candidate locations.
  // Used by the shared LocationAutocompleteInput component, which
  // every autocomplete surface in the app renders (Navbar, Home/
  // Browse search bars, host address autocomplete).
  //
  // biasLat/biasLng are OPTIONAL — pass the current known location
  // (renter's saved location, host's browser location) so results
  // are ranked with nearby matches first, matching Swiggy/Zomato/
  // Uber-style search behavior. Omit them and the backend falls back
  // to plain relevance ranking.
  search: async (query, biasLat, biasLng) => {
    const params = { q: query }
    if (biasLat != null && biasLng != null) {
      params.lat = biasLat
      params.lng = biasLng
    }
    const res = await api.get('/geocode/search', { params })
    return res.data.data
  },

  // Reverse geocoding — coordinates -> readable place name.
  // Used after browser Geolocation returns raw lat/lng.
  reverse: async (lat, lng) => {
    const res = await api.get('/geocode/reverse', { params: { lat, lng } })
    return res.data.data
  },
}

export default geocodingService