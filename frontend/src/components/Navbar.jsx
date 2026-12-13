import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Logo from './Logo.jsx'
import { getUser } from '../lib/auth.js'

export default function Navbar() {
  const user = getUser()
  return (
    <header className="site-nav">
      <div className="container">
        <Logo />
        <nav className="nav-links" aria-label="Menu utama">
          <a href="/#fitur">Fitur</a>
          <Link to="/katalog">Katalog</Link>
          <a href="/#keunggulan">Keunggulan</a>
        </nav>
        <div className="nav-actions">
          {user ? <Link to="/katalog" className="btn btn-primary">Buka aplikasi <ArrowRight size={16} /></Link> : <>
            <Link to="/masuk">Masuk</Link>
            <Link to="/daftar" className="btn btn-primary">Daftar gratis <ArrowRight size={16} /></Link>
          </>}
        </div>
      </div>
    </header>
  )
}
