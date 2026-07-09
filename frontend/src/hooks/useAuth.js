// src/hooks/useAuth.js
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  loginUser,
  registerUser,
  logoutUser,
  clearError,
  becomeHost as becomeHostAction,
  googleAuthUser,
} from '../store/slices/authSlice'

export function useAuth() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, isLoading, error, accessToken, refreshToken, isInitialized } =
    useSelector((state) => state.auth)

  // ── Login ─────────────────────────────────────────────────
  const login = async (data) => {
    const result = await dispatch(loginUser(data))
    if (loginUser.fulfilled.match(result)) navigate('/')
  }

  // ── Register ──────────────────────────────────────────────
  const register = async (data) => {
    const result = await dispatch(registerUser(data))
    if (registerUser.fulfilled.match(result)) navigate('/')
  }

  // ── Google Sign-In ────────────────────────────────────────
  // Called from GoogleAuthButton with the raw ID token (JWT string)
  // that Google Identity Services hands back in its credential
  // callback. Works for both brand-new signups and returning users —
  // the backend decides which one it is.
  const googleLogin = async (idToken) => {
    const result = await dispatch(googleAuthUser(idToken))
    if (googleAuthUser.fulfilled.match(result)) navigate('/')
    return googleAuthUser.fulfilled.match(result)
  }

  // ── Logout ────────────────────────────────────────────────
  const logout = async () => {
    await dispatch(logoutUser())
    navigate('/login')
  }

  // ── Become Host ───────────────────────────────────────────
  // Called from HostRegisterPage after form submission.
  // Returns true on success, false on failure.
  // On success: Redux + localStorage are updated with new JWT (role=HOST).
  // The navbar re-renders automatically — no re-login needed.
  const becomeHost = async (formData) => {
    const result = await dispatch(becomeHostAction(formData))
    return becomeHostAction.fulfilled.match(result)
  }

  return {
    user,
    isLoading,
    error,
    accessToken,
    refreshToken,
    isInitialized,
    isAuthenticated: !!accessToken,
    isHost: user?.role === 'HOST',
    login,
    register,
    googleLogin,
    logout,
    becomeHost,
    clearError: () => dispatch(clearError()),
  }
}