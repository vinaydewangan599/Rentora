import axios from 'axios'
import { store } from '../store/store'
import { setTokens, logoutUser, forceLogout } from '../store/slices/authSlice'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let isRefreshing = false
let failedQueue  = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => error ? p.reject(error) : p.resolve(token))
  failedQueue = []
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config

    // ✅ Handle both 401 (expired) and 403 (safety net)
    // But skip if this is already a retry or an auth-flow request
    // (login, refresh-token, AND logout — logout must NEVER trigger
    // a refresh attempt, otherwise an expired-token logout creates
    // an infinite logout -> 401 -> refresh-fails -> logout loop)
    const isAuthEndpoint = original.url?.includes('/auth/refresh-token') ||
                           original.url?.includes('/auth/login') ||
                           original.url?.includes('/auth/logout')

    if ((error.response?.status === 401 || error.response?.status === 403)
        && !original._retry
        && !isAuthEndpoint) {

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`
          return api(original)
        })
      }

      original._retry = true
      isRefreshing    = true

      const refreshToken = store.getState().auth.refreshToken

      if (!refreshToken) {
        store.dispatch(logoutUser())
        return Promise.reject(error)
      }

      try {
        const { data } = await axios.post(
          `${api.defaults.baseURL}/auth/refresh-token`,
          { refreshToken }
        )
        const { accessToken, refreshToken: newRefresh } = data.data
        store.dispatch(setTokens({ accessToken, refreshToken: newRefresh }))
        localStorage.setItem('accessToken',  accessToken)
        localStorage.setItem('refreshToken', newRefresh)
        processQueue(null, accessToken)
        original.headers.Authorization = `Bearer ${accessToken}`
        return api(original)

      } catch (refreshError) {
        processQueue(refreshError, null)
        // Refresh token is also invalid/expired — force a hard local logout.
        // We deliberately do NOT dispatch logoutUser() here, because that
        // thunk calls POST /auth/logout through this same `api` instance,
        // which would 401 again (token still expired) and could re-enter
        // this exact catch block. Clearing state directly breaks the cycle.
        store.dispatch(forceLogout())
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
        return Promise.reject(refreshError)

      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default api