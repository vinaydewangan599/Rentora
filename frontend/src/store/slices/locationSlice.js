// src/store/slices/locationSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getCurrentPosition } from '../../hooks/useGeolocation'
import geocodingService from '../../services/geocodingService'

const STORAGE_KEY   = 'rentora_location'
const PROMPTED_KEY  = 'rentora_location_prompted'

function readStoredLocation() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function persistLocation(location) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(location))
}

// ── Hydrate from localStorage on app load ───────────────────────
// Deliberately synchronous / no network call — if we already have a
// saved location, there is nothing to fetch. Only decides whether the
// first-visit permission modal should show.
export const initializeLocation = createAsyncThunk(
  'location/initialize',
  async () => {
    const saved = readStoredLocation()
    const hasPrompted = localStorage.getItem(PROMPTED_KEY) === 'true'
    return { saved, hasPrompted }
  }
)

// ── "Allow" on the permission modal ─────────────────────────────
export const detectLocation = createAsyncThunk(
  'location/detect',
  async (_, { rejectWithValue }) => {
    try {
      const { latitude, longitude } = await getCurrentPosition()
      const geo = await geocodingService.reverse(latitude, longitude)
      const location = {
        latitude,
        longitude,
        cityName: geo?.city || geo?.displayName || 'Your area',
        state: geo?.state || null,
        source: 'gps',
      }
      persistLocation(location)
      return location
    } catch (err) {
      // Covers both a denied browser permission AND a reverse-geocode
      // failure — either way, the caller (LocationPermissionModal)
      // falls back to the manual search modal.
      return rejectWithValue(
        err?.code === 1
          ? 'Location permission denied'
          : 'Could not detect your location'
      )
    }
  }
)

// ── Manual city selection (from LocationSearchModal) ────────────
export const setManualLocation = createAsyncThunk(
  'location/setManual',
  async (selectedResult) => {
    const location = {
      latitude: selectedResult.latitude,
      longitude: selectedResult.longitude,
      cityName: selectedResult.city || selectedResult.displayName,
      state: selectedResult.state || null,
      source: 'manual',
    }
    persistLocation(location)
    return location
  }
)

const locationSlice = createSlice({
  name: 'location',
  initialState: {
    latitude: null,
    longitude: null,
    cityName: null,
    state: null,
    source: null,       // 'gps' | 'manual' | null
    hasPrompted: false,  // true once the first-visit modal has been shown/dismissed
    isDetecting: false,
    error: null,
  },
  reducers: {
    dismissPrompt: (state) => {
      state.hasPrompted = true
      localStorage.setItem(PROMPTED_KEY, 'true')
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initializeLocation.fulfilled, (state, { payload }) => {
        if (payload.saved) {
          state.latitude  = payload.saved.latitude
          state.longitude = payload.saved.longitude
          state.cityName  = payload.saved.cityName
          state.state     = payload.saved.state
          state.source    = payload.saved.source
        }
        state.hasPrompted = payload.hasPrompted
      })

      .addCase(detectLocation.pending, (state) => {
        state.isDetecting = true
        state.error = null
      })
      .addCase(detectLocation.fulfilled, (state, { payload }) => {
        state.isDetecting = false
        state.latitude  = payload.latitude
        state.longitude = payload.longitude
        state.cityName  = payload.cityName
        state.state     = payload.state
        state.source    = payload.source
        state.hasPrompted = true
        localStorage.setItem(PROMPTED_KEY, 'true')
      })
      .addCase(detectLocation.rejected, (state, { payload }) => {
        state.isDetecting = false
        state.error = payload || 'Could not detect your location'
        state.hasPrompted = true
        localStorage.setItem(PROMPTED_KEY, 'true')
      })

      .addCase(setManualLocation.fulfilled, (state, { payload }) => {
        state.latitude  = payload.latitude
        state.longitude = payload.longitude
        state.cityName  = payload.cityName
        state.state     = payload.state
        state.source    = payload.source
        state.hasPrompted = true
        state.error = null
        localStorage.setItem(PROMPTED_KEY, 'true')
      })
  },
})

export const { dismissPrompt } = locationSlice.actions
export default locationSlice.reducer