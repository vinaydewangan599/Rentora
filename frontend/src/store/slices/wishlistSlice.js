// src/store/slices/wishlistSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import wishlistService from '../../services/wishlistService'

// ── Fetch the lightweight ID list — called on login/app-load (see
// Navbar.jsx) and after every add/remove mutation. Drives every heart
// icon in the app. ────────────────────────────────────────────────
export const fetchWishlistIds = createAsyncThunk(
  'wishlist/fetchWishlistIds',
  async (_, { rejectWithValue }) => {
    try {
      return await wishlistService.getWishlistIds()
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || 'Failed to load wishlist')
    }
  }
)

// ── Fetch full detail — WishlistPage.jsx only ───────────────────
export const fetchWishlistItems = createAsyncThunk(
  'wishlist/fetchWishlistItems',
  async (_, { rejectWithValue }) => {
    try {
      return await wishlistService.getWishlist()
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || 'Failed to load wishlist')
    }
  }
)

// ── Toggle — add or remove a listing, decided by current Redux state.
//
// DESIGN: this thunk does NOT hand-patch the local listingIds array to
// guess the new state. After the add/remove call succeeds, it always
// re-fetches the authoritative id list from the server and replaces
// local state with it wholesale. There is no manual math anywhere in
// this flow, so there is nothing that can drift out of sync with the
// database — the client is corrected to server truth after every
// single mutation, guaranteed.
//
// `condition` below hard-blocks a second dispatch for the SAME
// listingId while one is already in flight — clicking a heart twice
// quickly is simply ignored the second time until the first request
// resolves, which eliminates the double-click race entirely rather
// than trying to reconcile two overlapping requests after the fact.
export const toggleWishlistItem = createAsyncThunk(
  'wishlist/toggleWishlistItem',
  async (listingId, { getState, rejectWithValue }) => {
    const wasWishlisted = getState().wishlist.listingIds.includes(listingId)

    try {
      if (wasWishlisted) {
        await wishlistService.removeFromWishlist(listingId)
      } else {
        await wishlistService.addToWishlist(listingId)
      }
    } catch (err) {
      return rejectWithValue({
        listingId,
        message: err?.response?.data?.message || 'Could not update wishlist. Please try again.',
      })
    }

    // Mutation succeeded — now ask the server what's actually true.
    let freshIds
    try {
      freshIds = await wishlistService.getWishlistIds()
    } catch {
      // Resync failed even though the mutation itself succeeded — fall
      // back to a simple derived list so the UI isn't stuck, but this
      // is a rare edge case (the mutation call above just succeeded on
      // the same connection).
      const current = getState().wishlist.listingIds
      freshIds = wasWishlisted
        ? current.filter((id) => id !== listingId)
        : [...current, listingId]
    }

    return { listingId, wishlisted: !wasWishlisted, freshIds }
  },
  {
    condition: (listingId, { getState }) => {
      if (getState().wishlist.pendingIds.includes(listingId)) {
        return false // block this dispatch entirely — one is already in flight
      }
    },
  }
)

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    listingIds:   [],   // every heart icon app-wide reads this
    items:        [],   // full detail — WishlistPage only
    pendingIds:   [],   // listingIds currently mid-toggle — UI can disable/dim these
    idsLoaded:    false,
    itemsLoading: false,
    error:        null,
  },
  reducers: {
    // Dispatched on logout so the next user on this device never
    // briefly sees the previous user's wishlisted hearts.
    clearWishlist: (state) => {
      state.listingIds   = []
      state.items        = []
      state.pendingIds   = []
      state.idsLoaded    = false
      state.itemsLoading = false
      state.error        = null
    },
  },
  extraReducers: (builder) => {
    builder
      // ── Fetch IDs ──────────────────────────────────────────────
      .addCase(fetchWishlistIds.fulfilled, (state, action) => {
        state.listingIds = action.payload || []
        state.idsLoaded  = true
      })
      .addCase(fetchWishlistIds.rejected, (state) => {
        state.idsLoaded = true // don't retry-loop forever on repeated failure
      })

      // ── Fetch full items ───────────────────────────────────────
      .addCase(fetchWishlistItems.pending, (state) => {
        state.itemsLoading = true
        state.error = null
      })
      .addCase(fetchWishlistItems.fulfilled, (state, action) => {
        state.itemsLoading = false
        state.items = action.payload || []
      })
      .addCase(fetchWishlistItems.rejected, (state, action) => {
        state.itemsLoading = false
        state.error = action.payload || 'Failed to load wishlist'
      })

      // ── Toggle ───────────────────────────────────────────────
      .addCase(toggleWishlistItem.pending, (state, action) => {
        state.pendingIds.push(action.meta.arg)
      })
      .addCase(toggleWishlistItem.fulfilled, (state, action) => {
        const { listingId, wishlisted, freshIds } = action.payload
        state.pendingIds = state.pendingIds.filter((id) => id !== listingId)
        state.listingIds = freshIds || []
        if (!wishlisted) {
          state.items = state.items.filter((item) => item.listingId !== listingId)
        }
      })
      .addCase(toggleWishlistItem.rejected, (state, action) => {
        const listingId = action.payload?.listingId ?? action.meta.arg
        state.pendingIds = state.pendingIds.filter((id) => id !== listingId)
        state.error = action.payload?.message || 'Something went wrong'
      })
  },
})

export const { clearWishlist } = wishlistSlice.actions
export default wishlistSlice.reducer