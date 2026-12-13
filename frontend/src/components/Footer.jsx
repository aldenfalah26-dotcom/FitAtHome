import { Link } from 'react-router-dom'
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <span>© 2025 FitAtHome. Hak cipta dilindungi.</span>
        <nav aria-label="Tautan footer">
          <Link to="/privasi">Privasi</Link>
          <Link to="/syarat">Ketentuan layanan</Link>
          <Link to="/bantuan">Bantuan & dukungan</Link>
        </nav>
      </div>
    </footer>
  )
}
