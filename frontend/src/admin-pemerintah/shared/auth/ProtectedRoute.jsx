import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'

/** Hanya mengizinkan user login dengan salah satu role di `allow`. */
export default function ProtectedRoute({ allow }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (!allow.includes(user.role)) return <Navigate to="/login" replace />
  return <Outlet />
}
