import { useEffect } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { getUser, logout, setUser } from '../lib/auth.js'
import { api } from '../lib/api.js'
import { getProfile } from '../lib/profile.js'

// Pelindung halaman: wajib login; anggota baru wajib mengisi onboarding; admin=true hanya untuk pengelola.
export default function RequireAuth({ admin }) {
  const user = getUser()
  const loc = useLocation()
  const nav = useNavigate()
  // Cocokkan sesi dengan server: token palsu/kedaluwarsa dikeluarkan, role diambil dari database.
  useEffect(() => {
    if (!getUser()) return
    api('/me').then(({ user: u }) => {
      const cur = getUser()
      if (!cur) return
      setUser({ ...cur, role: u.role })
      if (admin && u.role !== 'admin') nav('/katalog', { replace: true })
    }).catch(err => { if (err.status === 401) { logout(); nav('/masuk', { replace: true }) } })
  }, [admin, nav])
  if (!user) return <Navigate to="/masuk" state={{ from: loc.pathname }} replace />
  if (admin && user.role !== 'admin') return <Navigate to="/katalog" replace />
  if (user.role !== 'admin' && !getProfile().onboarded && loc.pathname !== '/onboarding') return <Navigate to="/onboarding" replace />
  return <Outlet />
}
