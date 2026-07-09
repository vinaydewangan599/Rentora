import api from './api'

const authService = {
  register: async (data) => {
    const res = await api.post('/auth/register', data)
    return res.data.data
  },

  login: async (data) => {
    const res = await api.post('/auth/login', data)
    return res.data.data
  },

  // ✅ NEW: sends the Google ID token (from Google Identity Services'
  // credential callback) to the backend, which verifies it and returns
  // the same AuthResponse shape as login/register.
  googleAuth: async (idToken) => {
    const res = await api.post('/auth/google', { idToken })
    return res.data.data
  },

  logout: async (refreshToken) => {
    await api.post('/auth/logout', { refreshToken })
  },

  forgotPassword: async (email) => {
    const res = await api.post('/auth/forgot-password', { email })
    return res.data
  },

  // ✅ FIXED: backend requires confirmPassword field too
  resetPassword: async (token, newPassword) => {
    const res = await api.post('/auth/reset-password', {
      token,
      newPassword,
      confirmPassword: newPassword,
    })
    return res.data
  },

  clearTokens: () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
  },
}

export default authService