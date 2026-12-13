import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { KeyRound, ArrowRight } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import Field from '../components/Field.jsx'
import { setSession } from '../lib/auth.js'
import { api } from '../lib/api.js'

export default function Verify() {
  const nav = useNavigate()
  const email = useLocation().state?.email
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  if (!email) return <Navigate to="/masuk" replace />

  async function submit(e) {
    e.preventDefault()
    setInfo('')
    if (code.length !== 6) return setError('Masukkan 6 digit kode.')
    setBusy(true)
    try {
      setSession(await api('/auth/verify-otp', { email, code }))
      nav('/onboarding')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function resend() {
    setError(''); setInfo('')
    try { setInfo((await api('/auth/resend-otp', { email })).message) } catch (err) { setError(err.message) }
  }

  return (
    <AuthLayout side={<div className="side-panel"><h2>Satu langkah lagi.</h2><p className="muted">Verifikasi email memastikan akun ini benar milik Anda.</p></div>}>
      <h1>Cek email Anda</h1>
      <p className="muted sub">Kode 6 digit dikirim ke <b>{email}</b>. Berlaku 10 menit. Periksa juga folder spam.</p>
      <form onSubmit={submit} noValidate>
        <Field label="Kode OTP" icon={KeyRound} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456"
          value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} error={error} />
        {info && <p className="field-note">{info}</p>}
        <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={busy}>Verifikasi <ArrowRight size={18} /></button>
      </form>
      <p className="switch">Belum menerima kode? <button type="button" className="btn btn-ghost" onClick={resend}>Kirim ulang</button></p>
      <p className="switch"><Link to="/daftar" className="accent">Ganti email</Link></p>
    </AuthLayout>
  )
}
