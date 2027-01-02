import { Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'
import PortalRedirect from './PortalRedirect'

/** Hanya mengizinkan user login dengan salah satu role di `allow`. */
export default function ProtectedRoute({ allow }) {
  const { user } = useAuth()
  if (!user) return <PortalRedirect to="/login" />
  if (!allow.includes(user.role)) return <PortalRedirect to="/login" />
  return <Outlet />
}
