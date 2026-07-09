// src/store/store.js
import { configureStore } from '@reduxjs/toolkit'
import authReducer     from './slices/authSlice'
import listingReducer  from './slices/listingSlice'
import wishlistReducer from './slices/wishlistSlice'
import locationReducer from './slices/locationSlice'

export const store = configureStore({
  reducer: {
    auth:     authReducer,
    listing:  listingReducer,
    wishlist: wishlistReducer,
    location: locationReducer,
  },
})