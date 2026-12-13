import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getUser } from '../lib/auth.js'
import { getProfile } from '../lib/profile.js'

// Pelindung halaman: wajib login; anggota baru wajib mengisi onboarding; admin=true hanya untuk pengelola.
export default function RequireAuth({ admin }) {
  const user = getUser()
  const loc = useLocation()
  if (!user) return <Navigate to="/masuk" state={{ from: loc.pathname }} replace />
  if (admin && user.role !== 'admin') return <Navigate to="/katalog" replace />
  if (user.role !== 'admin' && !getProfile().onboarded && loc.pathname !== '/onboarding') return <Navigate to="/onboarding" replace />
  return <Outlet />
}
