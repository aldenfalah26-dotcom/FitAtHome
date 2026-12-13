import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Flame, LogOut } from 'lucide-react'
import Footer from './Footer.jsx'
import { getUser, logout } from '../lib/auth.js'
import { streak } from '../lib/history.js'

// Kerangka halaman setelah masuk: menu atas, isi halaman, footer.
export default function AppLayout({ children }) {
  const nav = useNavigate()
  const user = getUser() || { nama: 'Pengguna', role: 'member' }
  const initials = user.nama.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
  const links = [['/katalog', 'Katalog Program'], ['/latihan', 'Latihan Aktif'], ['/dasbor', 'Kemajuan & Statistik']]
  if (user.role === 'admin') links.push(['/admin', 'Admin Portal'])
  const s = streak()
  return (
    <>
      <header className="app-nav">
        <div className="container app-nav-in">
          <Link to="/" className="logo">FITATHOME<i /></Link>
          <span className="streak"><Flame size={13} /> {s} hari beruntun</span>
          <nav className="app-links" aria-label="Menu aplikasi">
            {links.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'on' : '')}>{label}</NavLink>)}
          </nav>
          <Link to="/profil" className="user" aria-label="Profil saya"><span className="avatar">{initials}</span><span className="user-name">{user.nama}</span></Link>
          <button className="icon-btn out" aria-label="Keluar" title="Keluar" onClick={() => { logout(); nav('/') }}><LogOut size={16} /></button>
        </div>
      </header>
      <main className="container app-main">{children}</main>
      <Footer />
    </>
  )
}
