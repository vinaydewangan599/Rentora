// src/services/userService.js
import api from './api'

const userService = {

  // ── Update basic profile info (name, phone, photo) ──────────
  updateProfile: async (data) => {
    const res = await api.patch('/user/profile', data)
    return res.data.data
  },

  // ── Change password ──────────────────────────────────────────
  changePassword: async (data) => {
    const res = await api.patch('/user/password', data)
    return res.data
  },

  // ── Email change: step 1 — send OTP to the new email ─────────
  initiateEmailChange: async (data) => {
    const res = await api.post('/user/email/initiate', data)
    return res.data
  },

  // ── Email change: step 2 — verify OTP ─────────────────────────
  // Returns a fresh AuthResponse (new JWT) — handled via the
  // verifyEmailChange thunk in authSlice, not called directly here.
  verifyEmailChange: async (otpCode) => {
    const res = await api.post('/user/email/verify', { otpCode })
    return res.data.data
  },

  // ── Host profile (bio, business details, host type) ──────────
  getHostProfile: async () => {
    const res = await api.get('/user/host-profile')
    return res.data.data
  },

  updateHostProfile: async (data) => {
    const res = await api.patch('/user/host-profile', data)
    return res.data.data
  },
}

export default userService