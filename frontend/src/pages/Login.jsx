import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Mail, Lock, ArrowRight, Flame, Timer, Target } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import Field from '../components/Field.jsx'
import { setSession } from '../lib/auth.js'
import { api } from '../lib/api.js'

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
  const [form, setForm] = useState({ id: '', sandi: '', ingat: false })
  const [errors, setErrors] = useState({})
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    const er = {}
    if (!form.id.trim()) er.id = 'Isi email Anda.'
    if (!form.sandi) er.sandi = 'Isi kata sandi Anda.'
    setErrors(er)
    if (Object.keys(er).length) return
    setBusy(true)
    try {
      const data = await api('/auth/login', { email: form.id, sandi: form.sandi })
      setSession(data)
      nav(data.user.role === 'admin' ? '/admin' : loc.state?.from || '/katalog')
    } catch (err) {
      if (err.data?.needOtp) return nav('/verifikasi', { state: { email: err.data.email } })
      setErrors({ sandi: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout side={<Side />}>
      <h1>Selamat datang kembali!</h1>
      <p className="muted sub">Masukkan akun Anda untuk melanjutkan latihan dan melihat statistik kalori.</p>
      <form onSubmit={submit} noValidate>
        <Field label="Email" type="email" icon={Mail} placeholder="rian.pratama@email.com" value={form.id} onChange={set('id')} error={errors.id} autoComplete="username" />
        <Field label="Kata sandi" icon={Lock} type="password" placeholder="Masukkan kata sandi" value={form.sandi} onChange={set('sandi')} error={errors.sandi} autoComplete="current-password"
          rightLabel={<Link to="/bantuan" className="accent small">Lupa sandi?</Link>} />
        <label className="check-row">
          <input type="checkbox" checked={form.ingat} onChange={set('ingat')} />
          <span>Ingat saya di perangkat ini</span>
        </label>
        <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={busy}>Masuk ke dasbor <ArrowRight size={18} /></button>
      </form>
      <p className="switch">Belum punya akun? <Link to="/daftar" className="accent">Daftar gratis</Link></p>
    </AuthLayout>
  )
}
