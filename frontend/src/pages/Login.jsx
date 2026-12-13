import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Mail, Lock, ArrowRight, Flame, Timer, Target } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import Field from '../components/Field.jsx'
import { ADMIN_DEMO, getUser, setUser } from '../lib/auth.js'

function Side() {
  return (
    <div className="side-panel">
      <p className="pill"><i className="dot" /> Selamat datang kembali</p>
      <h2>Konsistensi mengalahkan intensitas sesaat.</h2>
      <p className="muted">Lanjutkan momentum latihan Anda hari ini. Program, timer interval, dan catatan kalori Anda sudah menunggu.</p>
    </div>
  )
}

export default function Login() {
  const nav = useNavigate()
  const loc = useLocation()
  const [params] = useSearchParams()
  const adminMode = params.get('admin') === '1'
  const [form, setForm] = useState({ id: '', sandi: '', ingat: false })
  const [errors, setErrors] = useState({})
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  function submit(e) {
    e.preventDefault()
    const er = {}
    if (!form.id.trim()) er.id = 'Isi email atau nomor telepon Anda.'
    if (!form.sandi) er.sandi = 'Isi kata sandi Anda.'
    setErrors(er)
    if (Object.keys(er).length) return
    // Mock: akun mana pun masuk sebagai anggota; akun admin contoh masuk sebagai pengelola.
    // Ganti dengan panggilan REST API saat backend siap.
    const id = form.id.trim().toLowerCase()
    if (id === ADMIN_DEMO.email) {
      if (form.sandi !== ADMIN_DEMO.sandi) return setErrors({ sandi: 'Kata sandi admin salah.' })
      setUser({ nama: 'Admin FitAtHome', email: id, role: 'admin' })
      return nav('/admin')
    }
    const old = getUser()
    setUser(old && old.email === id ? old : { nama: id.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), email: id, goals: ['bakar-lemak'], role: 'member' })
    nav(loc.state?.from || '/katalog')
  }

  return (
    <AuthLayout side={<Side />}>
      <h1>Selamat datang kembali!</h1>
      <p className="muted sub">Masukkan akun Anda untuk melanjutkan latihan dan melihat statistik kalori.</p>
      <form onSubmit={submit} noValidate>
        <Field label="Email atau nomor telepon" icon={Mail} placeholder="rian.pratama@email.com" value={form.id} onChange={set('id')} error={errors.id} autoComplete="username" />
        <Field label="Kata sandi" icon={Lock} type="password" placeholder="Masukkan kata sandi" value={form.sandi} onChange={set('sandi')} error={errors.sandi} autoComplete="current-password"
          rightLabel={<Link to="/bantuan" className="accent small">Lupa sandi?</Link>} />
        <label className="check-row">
          <input type="checkbox" checked={form.ingat} onChange={set('ingat')} />
          <span>Ingat saya di perangkat ini</span>
        </label>
        <button className="btn btn-primary btn-lg btn-block" type="submit">Masuk ke dasbor <ArrowRight size={18} /></button>
      </form>
      <p className="switch">Belum punya akun? <Link to="/daftar" className="accent">Daftar gratis</Link></p>
      {adminMode
        ? <p className="switch admin-link">Akun admin contoh: <b>{ADMIN_DEMO.email}</b> / <b>{ADMIN_DEMO.sandi}</b></p>
        : <p className="switch admin-link"><Link to="/masuk?admin=1">Masuk sebagai pengelola</Link></p>}
    </AuthLayout>
  )
}
