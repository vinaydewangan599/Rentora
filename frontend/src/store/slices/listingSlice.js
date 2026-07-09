// src/store/slices/listingSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getCurrentPosition } from '../../hooks/useGeolocation'

// ── Initial form state — mirrors all 4 steps ─────────────────
const initialFormData = {
  // Step 1 — Basic Information
  title:          '',
  categoryId:     '',
  categoryName:   '',
  categoryIcon:   '',
  description:    '',
  brand:          '',
  model:          '',
  condition:      '',
  whatsIncluded:  '',
  specifications: '',
  images:         [], // array of { file, previewUrl, cloudinaryUrl }

  // Step 2 — Pricing & Availability
  pricePerDay:        '',
  securityDeposit:    '',
  cleaningFee:        '',
  extraDayPrice:      '',
  minRentalDuration:  '1',
  maxRentalDuration:  '30',
  advanceNotice:      '1',
  instantBook:        true,
  unavailableDates:   [],

  // Step 3 — Location & Settings
  // Free-text pickupLocation/city/state/postalCode entry has been
  // REMOVED. The host now selects one of their Saved Addresses via
  // AddressPicker (reusing the existing Address module) instead of
  // typing/autocompleting a general area.
  addressId:       null,
  // Full address object from AddressPicker's selection, kept here
  // purely for DISPLAY (e.g. a summary card on Step4Review) — the
  // backend only ever receives addressId; this is never itself sent
  // in the create/update payload.
  selectedAddress: null,

  // Exact GPS pin — independent of the selected address. Populated by
  // "Use my current location" (detectHostLocation below) and/or by
  // dragging the marker on LocationPickerMap. This is what actually
  // gets sent to the backend as latitude/longitude, and later powers
  // the renter's "Navigate to Pickup Point" Google Maps link.
  latitude:  null,
  longitude: null,

  instantBookStep3:    true,
  allowSelfPickup:     true,
  requireVerification: false,
  enableDelivery:      true,

  // Transient UI-only flags — true while detectHostLocation() is
  // resolving the browser's GPS. Not sent to the backend; purely so
  // Step3Location/EditListingPage can show a spinner on the "Use my
  // current location" button.
  isDetectingLocation: false,
  locationDetectError: null,
}

// ── "Use my current location" — captures the host's exact browser GPS
// coordinates. Unlike the earlier version of this thunk, it no longer
// reverse-geocodes to fill in an address text field: the pickup
// ADDRESS now comes from AddressPicker (a Saved Address selection),
// completely independent of these coordinates. This thunk's only job
// is "get me lat/lng", which also keeps it fast and removes a
// dependency on the geocoding backend for this specific flow. ────────
export const detectHostLocation = createAsyncThunk(
  'listing/detectHostLocation',
  async (_, { rejectWithValue }) => {
    try {
      const { latitude, longitude } = await getCurrentPosition()
      return { latitude, longitude }
    } catch (err) {
      return rejectWithValue(
        err?.code === 1
          ? 'Location permission denied. Please drag the pin on the map manually.'
          : 'Could not detect your location. Please drag the pin on the map manually.'
      )
    }
  }
)

const listingSlice = createSlice({
  name: 'listing',
  initialState: {
    currentStep: 1,       // 1 | 2 | 3 | 4
    formData:    initialFormData,
    isPublished: false,

    // ── API state ────────────────────────────────────────────
    isSubmitting: false,  // true while createListing/updateListing API call is in flight
    submitError:  null,   // error message if create/update fails
  },
  reducers: {

    // ── Step navigation ──────────────────────────────────────
    goToStep: (state, { payload }) => {
      state.currentStep = payload
    },
    nextStep: (state) => {
      if (state.currentStep < 4) state.currentStep += 1
    },
    prevStep: (state) => {
      if (state.currentStep > 1) state.currentStep -= 1
    },

    // ── Update any field(s) in formData ──────────────────────
    // Usage: dispatch(updateFormData({ title: 'My camera' }))
    updateFormData: (state, { payload }) => {
      state.formData = { ...state.formData, ...payload }
    },

    // ── Load existing listing into formData (for Edit page) ──
    // Usage: dispatch(loadListingIntoForm(listingResponseFromApi))
    loadListingIntoForm: (state, { payload }) => {
      state.formData = { ...state.formData, ...payload }
    },

    // ── Images ───────────────────────────────────────────────
    addImage: (state, { payload }) => {
      // payload: { previewUrl, cloudinaryUrl }
      if (state.formData.images.length < 10) {
        state.formData.images.push(payload)
      }
    },
    removeImage: (state, { payload }) => {
      // payload: index
      state.formData.images.splice(payload, 1)
    },
    reorderImages: (state, { payload }) => {
      // payload: new images array
      state.formData.images = payload
    },
    updateImage: (state, { payload }) => {
      // payload: { index, fields }
      // Used by PhotoUploader to patch one image's upload state
      // (progress, cloudinaryUrl, uploading, error) without replacing the whole array
      const { index, fields } = payload
      if (state.formData.images[index]) {
        state.formData.images[index] = { ...state.formData.images[index], ...fields }
      }
    },

    // ── Unavailable dates ────────────────────────────────────
    addUnavailableDate: (state, { payload }) => {
      if (!state.formData.unavailableDates.includes(payload)) {
        state.formData.unavailableDates.push(payload)
      }
    },
    removeUnavailableDate: (state, { payload }) => {
      state.formData.unavailableDates = state.formData.unavailableDates.filter(
        (d) => d !== payload
      )
    },

    // ── Address selection (AddressPicker) ────────────────────
    // Usage: dispatch(selectAddress(addressObjectFromAddressPicker))
    selectAddress: (state, { payload }) => {
      state.formData.addressId = payload?.id ?? null
      state.formData.selectedAddress = payload ?? null
    },

    // ── API submit state ──────────────────────────────────────
    submitStart: (state) => {
      state.isSubmitting = true
      state.submitError  = null
    },
    submitFailure: (state, { payload }) => {
      state.isSubmitting = false
      state.submitError  = payload
    },

    // ── Publish success ──────────────────────────────────────
    setPublished: (state) => {
      state.isPublished  = true
      state.isSubmitting = false
      state.submitError  = null
    },

    // ── Reset everything (after publish or on unmount) ───────
    resetListing: (state) => {
      state.currentStep   = 1
      state.formData      = initialFormData
      state.isPublished   = false
      state.isSubmitting  = false
      state.submitError   = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(detectHostLocation.pending, (state) => {
        state.formData.isDetectingLocation = true
        state.formData.locationDetectError = null
      })
      .addCase(detectHostLocation.fulfilled, (state, { payload }) => {
        state.formData = {
          ...state.formData,
          ...payload, // { latitude, longitude }
          isDetectingLocation: false,
          locationDetectError: null,
        }
      })
      .addCase(detectHostLocation.rejected, (state, { payload }) => {
        state.formData.isDetectingLocation = false
        state.formData.locationDetectError = payload || 'Could not detect your location.'
      })
  },
})

export const {
  goToStep,
  nextStep,
  prevStep,
  updateFormData,
  loadListingIntoForm,
  addImage,
  removeImage,
  reorderImages,
  updateImage,
  addUnavailableDate,
  removeUnavailableDate,
  selectAddress,
  submitStart,
  submitFailure,
  setPublished,
  resetListing,
} = listingSlice.actions

export default listingSlice.reducer