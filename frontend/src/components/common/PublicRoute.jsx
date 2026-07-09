import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export default function PublicRoute() {
  const { isAuthenticated, isInitialized } = useAuth()

  if (!isInitialized) return null

  return isAuthenticated ? <Navigate to="/" replace /> : <Outlet />
}