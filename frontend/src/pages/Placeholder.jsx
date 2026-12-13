import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import AppLayout from '../components/AppLayout.jsx'
import Footer from '../components/Footer.jsx'

export default function Placeholder({ title, stage, app }) {
  const body = (
    <div className="placeholder">
      <h1>{title}</h1>
      <p>{stage ? `Halaman ini dikerjakan pada ${stage}.` : 'Periksa kembali alamat yang Anda buka.'}</p>
      <Link to={app ? '/katalog' : '/'} className="btn btn-ghost">{app ? 'Kembali ke katalog' : 'Kembali ke beranda'}</Link>
    </div>
  )
  if (app) return <AppLayout>{body}</AppLayout>
  return (<><Navbar /><main className="container">{body}</main><Footer /></>)
}
