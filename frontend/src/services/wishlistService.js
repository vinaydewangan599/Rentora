// src/services/wishlistService.js
import api from './api'

const wishlistService = {
  addToWishlist: async (listingId) => {
    const res = await api.post(`/wishlist/${listingId}`)
    return res.data
  },

  removeFromWishlist: async (listingId) => {
    const res = await api.delete(`/wishlist/${listingId}`)
    return res.data
  },

  getWishlist: async () => {
    const res = await api.get('/wishlist')
    return res.data.data
  },

  getWishlistIds: async () => {
    const res = await api.get('/wishlist/ids')
    return res.data.data
  },
}

export default wishlistService