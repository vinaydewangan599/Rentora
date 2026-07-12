// src/store/slices/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import authService from '../../services/authService'
import hostService from '../../services/hostService'
import userService from '../../services/userService'
import { toast } from 'react-toastify'

// ── Existing thunks ──────────────────────────────────────────

export const registerUser = createAsyncThunk(
  'auth/register',
  async (data, { rejectWithValue }) => {
    try {
      return await authService.register(data)
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Registration failed')
    }
  }
)

export const loginUser = createAsyncThunk(
  'auth/login',
  async (data, { rejectWithValue }) => {
    try {
      return await authService.login(data)
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Login failed')
    }
  }
)

// ── Google Sign-In ────────────────────────────────────────────
// Takes the raw Google ID token (JWT credential string) handed to us
// by Google Identity Services' callback. Backend verifies it and
// returns the same AuthResponse shape as loginUser/registerUser, so
// this reuses handleAuthFulfilled below — no separate reducer logic
// needed for "is this a new account or existing" — the backend
// decides that and the frontend just stores whatever token comes back.
export const googleAuthUser = createAsyncThunk(
  'auth/googleAuth',
  async (idToken, { rejectWithValue }) => {
    try {
      return await authService.googleAuth(idToken)
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Google sign-in failed')
    }
  }
)

// ── Logout ─────────────────────────────────────────────────
// NOTE: This thunk calls POST /auth/logout via the shared `api`
// instance. If the access token is already expired when this is
// called, the request will 401. api.js's interceptor explicitly
// excludes '/auth/logout' from triggering a refresh-retry cycle
// (see isAuthEndpoint check in api.js), so a failed logout call
// here simply fails silently and falls through to clearTokens().
// We never want logout to throw or block the UI from clearing state.
export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { getState }) => {
    const { refreshToken } = getState().auth
    try {
      if (refreshToken) await authService.logout(refreshToken)
    } catch (err) {
      // Swallow errors — token may already be expired/invalid server-side.
      // Logout should always succeed locally regardless of backend response.
    }
    authService.clearTokens()
  }
)

export const initializeAuth = createAsyncThunk(
  'auth/initialize',
  async (_, { rejectWithValue }) => {
    try {
      const accessToken  = localStorage.getItem('accessToken')
      const refreshToken = localStorage.getItem('refreshToken')
      const user         = JSON.parse(localStorage.getItem('user') || 'null')
      if (!accessToken || !user) return null
      return { accessToken, refreshToken, user }
    } catch {
      return rejectWithValue(null)
    }
  }
)

// ── Become Host thunk ─────────────────────────────────────────
// Calls POST /api/v1/host/register.
// Backend returns a fresh AuthResponse with role=HOST in the JWT.
// We store the new tokens + updated user so the navbar reflects
// HOST role immediately without requiring a re-login.

export const becomeHost = createAsyncThunk(
  'auth/becomeHost',
  async (formData, { rejectWithValue }) => {
    try {
       return await hostService.registerAsHost(formData)
      // Returns: { accessToken, refreshToken, expiresIn, user: { role: 'HOST', ... } }
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Host registration failed. Please try again.'
      )
    }
  }
)

// ── Verify Email Change thunk ─────────────────────────────────
// Calls POST /api/v1/user/email/verify.
// Backend returns a fresh AuthResponse — the JWT subject (email) has
// changed, so a brand-new access/refresh token pair is required for
// subsequent requests to keep authenticating. Reuses the same
// handleAuthFulfilled pattern as becomeHost below.

export const verifyEmailChange = createAsyncThunk(
  'auth/verifyEmailChange',
  async (otpCode, { rejectWithValue }) => {
    try {
      return await userService.verifyEmailChange(otpCode)
      // Returns: { accessToken, refreshToken, expiresIn, user: { email: newEmail, ... } }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Verification failed')
    }
  }
)

// ── Slice ────────────────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user:          null,
    accessToken:   null,
    refreshToken:  null,
    isLoading:     false,
    isInitialized: false,
    error:         null,
  },
  reducers: {
    clearError: (state) => { state.error = null },
    setTokens:  (state, { payload }) => {
      state.accessToken  = payload.accessToken
      state.refreshToken = payload.refreshToken
    },

    // ── Update user in place — no new tokens involved ────────
    // Used after Profile Settings edits (name, phone, photo). These
    // never touch the JWT subject (email), so no token reissue is
    // needed — just keep Redux + localStorage in sync so Navbar/
    // Sidebar reflect the change immediately without a re-login.
    updateUser: (state, { payload }) => {
      state.user = { ...state.user, ...payload }
      localStorage.setItem('user', JSON.stringify(state.user))
    },

    // ── Force logout — synchronous, NO network call ──────────
    // Used exclusively by api.js's response interceptor when a
    // token refresh attempt fails (refresh token itself expired).
    // Deliberately does NOT call logoutUser() thunk, because that
    // thunk hits POST /auth/logout through the same intercepted
    // `api` instance — if the token is expired, that call would
    // 401 again and could re-enter the interceptor's catch block,
    // creating an infinite logout -> 401 -> refresh-fail -> logout loop.
    // This reducer just wipes Redux state directly; api.js also
    // clears localStorage itself right after dispatching this.
    forceLogout: (state) => {
      state.user          = null
      state.accessToken   = null
      state.refreshToken  = null
      state.isLoading      = false
      state.error          = null
    },
  },
  extraReducers: (builder) => {
    const handlePending  = (state) => { state.isLoading = true; state.error = null }
    const handleRejected = (state, { payload }) => {
      state.isLoading = false
      state.error     = payload
      toast.error(payload)
    }

    // Shared handler: store tokens + user in Redux AND localStorage
    const handleAuthFulfilled = (state, { payload }) => {
      state.isLoading    = false
      state.user         = payload.user
      state.accessToken  = payload.accessToken
      state.refreshToken = payload.refreshToken
      localStorage.setItem('accessToken',  payload.accessToken)
      localStorage.setItem('refreshToken', payload.refreshToken)
      localStorage.setItem('user',         JSON.stringify(payload.user))
    }

    builder
      // ── Register ────────────────────────────────────────
      .addCase(registerUser.pending,   handlePending)
      .addCase(registerUser.fulfilled, handleAuthFulfilled)
      .addCase(registerUser.rejected,  handleRejected)

      // ── Login ───────────────────────────────────────────
      .addCase(loginUser.pending,   handlePending)
      .addCase(loginUser.fulfilled, (state, action) => {
        handleAuthFulfilled(state, action)
        toast.success('Welcome back!')
      })
      .addCase(loginUser.rejected, handleRejected)

      // ── Google Sign-In ───────────────────────────────────
      // Same handling whether the backend created a new account or
      // logged into an existing one — reuses handleAuthFulfilled.
      .addCase(googleAuthUser.pending,   handlePending)
      .addCase(googleAuthUser.fulfilled, (state, action) => {
        handleAuthFulfilled(state, action)
        toast.success('Signed in with Google')
      })
      .addCase(googleAuthUser.rejected, handleRejected)

      // ── Logout ──────────────────────────────────────────
      // Safety net: explicitly clear localStorage here too, in case
      // authService.clearTokens() ever changes or fails silently.
      // This reducer always runs after logoutUser() resolves, regardless
      // of whether the backend /auth/logout call succeeded or failed
      // (the thunk now swallows that error — see logoutUser above).
      .addCase(logoutUser.fulfilled, (state) => {
        state.user         = null
        state.accessToken  = null
        state.refreshToken = null
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
      })

      // ── Initialize (page refresh) ───────────────────────
      .addCase(initializeAuth.fulfilled, (state, { payload }) => {
        state.isInitialized = true
        if (payload) {
          state.user         = payload.user
          state.accessToken  = payload.accessToken
          state.refreshToken = payload.refreshToken
        }
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.isInitialized = true
      })

      // ── Become Host ─────────────────────────────────────
      // Reuses handleAuthFulfilled: stores new JWT (role=HOST)
      // and updated user object → navbar re-renders automatically
      .addCase(becomeHost.pending,   handlePending)
      .addCase(becomeHost.fulfilled, (state, action) => {
        handleAuthFulfilled(state, action)
        // No toast here — HostRegisterPage shows the success screen instead
      })
      .addCase(becomeHost.rejected,  handleRejected)

      // ── Verify Email Change ─────────────────────────────
      // Reuses handleAuthFulfilled: stores new JWT (new email subject)
      // and updated user object → Navbar/Sidebar reflect new email
      // immediately, no re-login required.
      .addCase(verifyEmailChange.pending,   handlePending)
      .addCase(verifyEmailChange.fulfilled, (state, action) => {
        handleAuthFulfilled(state, action)
        toast.success('Email updated successfully')
      })
      .addCase(verifyEmailChange.rejected,  handleRejected)
  },
})

export const { clearError, setTokens, updateUser, forceLogout } = authSlice.actions
export default authSlice.reducer