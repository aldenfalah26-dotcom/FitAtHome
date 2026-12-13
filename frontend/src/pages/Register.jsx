import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, ArrowRight, Flame, Dumbbell, Move, Check, ListChecks, BarChart3, Sparkles } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import Field from '../components/Field.jsx'
import { api } from '../lib/api.js'

const goals = [
  { id: 'bakar-lemak', icon: Flame, title: 'Bakar lemak', sub: 'Fat loss intensif' },
  { id: 'bentuk-otot', icon: Dumbbell, title: 'Bentuk otot', sub: 'Stamina & power' },
  { id: 'mobilitas', icon: Move, title: 'Mobilitas', sub: 'Kelenturan sendi' },
]

// Skor kekuatan sandi 0-4: panjang, huruf besar, angka, simbol.
function strength(pw) {
  let s = 0
  if (pw.length >= 8) s++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++
  if (/\d/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  return s
}
const strengthLabel = ['Terlalu pendek', 'Lemah', 'Cukup', 'Kuat', 'Sangat kuat']

function Side() {
  return (
    <div className="side-panel">
      <p className="pill"><i className="dot" /> Gratis untuk memulai</p>
      <h2>Level baru<br /><span className="accent">latihan tanpa beban.</span></h2>
      <p className="muted">Program latihan terukur untuk membentuk fisik tangguh dari kenyamanan ruang tamu Anda.</p>
      <ul className="side-list">
        <li><ListChecks size={18} /><div><strong>Program HIIT & kalistenik</strong><p>Panduan bertahap tanpa perlengkapan mahal.</p></div></li>
        <li><Sparkles size={18} /><div><strong>Disesuaikan untuk Anda</strong><p>Level, durasi, dan keluhan Anda menentukan isi latihan.</p></div></li>
        <li><BarChart3 size={18} /><div><strong>Progres & streak mingguan</strong><p>Pantau kalori terbakar dan konsistensi latihan.</p></div></li>
      </ul>
      <div className="quote"><b>Mulai dalam 3 langkah</b><p>1. Daftar dan isi data diri. 2. Pilih program yang cocok. 3. Jalankan timer interval dan lihat kalori terbakar.</p></div>
    </div>
  )
}

export default function Register() {
  const nav = useNavigate()
  const [form, setForm] = useState({ nama: '', email: '', sandi: '', agree: false })
  const [picked, setPicked] = useState(['bakar-lemak'])
  const [errors, setErrors] = useState({})
  const score = strength(form.sandi)
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const toggle = id => setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]))

  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    const er = {}
    if (form.nama.trim().length < 3) er.nama = 'Isi nama lengkap minimal 3 karakter.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = 'Masukkan alamat email yang valid.'
    if (form.sandi.length < 8) er.sandi = 'Kata sandi minimal 8 karakter.'
    if (!picked.length) er.goals = 'Pilih minimal satu target latihan.'
    if (!form.agree) er.agree = 'Setujui syarat layanan untuk melanjutkan.'
    setErrors(er)
    if (Object.keys(er).length) return
    setBusy(true)
    try {
      const data = await api('/auth/register', { nama: form.nama, email: form.email, sandi: form.sandi, goals: picked })
      nav('/verifikasi', { state: { email: data.email } })
    } catch (err) {
      setErrors({ email: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout side={<Side />}>
      <h1>Mulai perjalanan kebugaran Anda</h1>
      <p className="muted sub">Daftar dalam 30 detik dan mulai latihan pertama Anda tanpa biaya.</p>
      <form onSubmit={submit} noValidate>
        <Field label="Nama lengkap" hint="Contoh: Rian Pratama" icon={User} placeholder="Rian Pratama" value={form.nama} onChange={set('nama')} error={errors.nama} autoComplete="name" />
        <Field label="Alamat email aktif" icon={Mail} type="email" placeholder="rian.pratama@domain.com" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
        <Field label="Kata sandi" icon={Lock} type="password" placeholder="Minimal 8 karakter" value={form.sandi} onChange={set('sandi')} error={errors.sandi} autoComplete="new-password"
          rightLabel={form.sandi && <span className="strength-label">{strengthLabel[score]}</span>} />
        <div className="strength" aria-hidden="true">{[1, 2, 3, 4].map(n => <i key={n} className={score >= n ? 'on' : ''} />)}</div>
        <p className="field-note">Gunakan huruf besar dan kecil, angka, serta simbol agar lebih kuat.</p>

        <fieldset className="goals">
          <legend>Target utama latihan (pilih fokus)</legend>
          <div className="goal-grid">
            {goals.map(g => {
              const on = picked.includes(g.id)
              return (
                <button type="button" key={g.id} className={'goal' + (on ? ' on' : '')} aria-pressed={on} onClick={() => toggle(g.id)}>
                  <g.icon size={16} />
                  <strong>{g.title}</strong>
                  <small>{g.sub}</small>
                  {on && <Check size={14} className="goal-check" />}
                </button>
              )
            })}
          </div>
          {errors.goals && <p className="field-error" role="alert">{errors.goals}</p>}
        </fieldset>

        <label className="check-row">
          <input type="checkbox" checked={form.agree} onChange={set('agree')} />
          <span>Saya menyetujui <Link to="/syarat">Syarat Layanan</Link> dan <Link to="/privasi">Kebijakan Privasi</Link> FitAtHome.</span>
        </label>
        {errors.agree && <p className="field-error" role="alert">{errors.agree}</p>}

        <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={busy}>Buat akun & mulai latihan <ArrowRight size={18} /></button>
      </form>
      <p className="switch">Sudah punya akun? <Link to="/masuk" className="accent">Masuk di sini</Link></p>
    </AuthLayout>
  )
}
