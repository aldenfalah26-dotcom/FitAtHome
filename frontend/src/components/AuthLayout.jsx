import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Logo from './Logo.jsx'
import Footer from './Footer.jsx'

// Kerangka halaman Daftar & Masuk: header kecil, panel kiri (promo), panel kanan (form).
export default function AuthLayout({ side, children }) {
  return (
    <div className="auth-page">
      <header className="auth-top container">
        <Link to="/" className="back-link"><ArrowLeft size={16} /> Kembali ke beranda</Link>
        <Logo />
        <a href="#" className="auth-help">Bantuan</a>
      </header>
      <main className="auth-grid container">
        <aside className="auth-side">{side}</aside>
        <section className="auth-card">{children}</section>
      </main>
      <Footer />
    </div>
  )
}
