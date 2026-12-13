import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Mail, Check } from 'lucide-react'
import AppLayout from '../components/AppLayout.jsx'
import Field from '../components/Field.jsx'
import { getUser, setUser, logout } from '../lib/auth.js'
import { getProfile, saveProfile } from '../lib/profile.js'
import { describeAdaptations } from '../lib/personalize.js'
import { clearHistory } from '../lib/history.js'

const GOALS = [['bakar-lemak', 'Bakar lemak'], ['bentuk-otot', 'Bentuk otot'], ['mobilitas', 'Mobilitas']]
const EXPERIENCE = [['pemula', 'Pemula'], ['menengah', 'Menengah'], ['lanjutan', 'Lanjutan']]
const INJURIES = [['bebas', 'Tidak ada keluhan'], ['lutut', 'Lutut'], ['punggung', 'Punggung bawah'], ['bahu', 'Bahu'], ['pergelangan', 'Pergelangan']]

function Chips({ options, isOn, onPick }) {
  return <div className="chips wrap">{options.map(([id, t]) => <button key={id} type="button" className={isOn(id) ? 'on' : ''} aria-pressed={isOn(id)} onClick={() => onPick(id)}>{isOn(id) && <Check size={13} />} {t}</button>)}</div>
}

export default function Profile() {
  const nav = useNavigate()
  const user = getUser()
  const [nama, setNama] = useState(user.nama)
  const [goals, setGoals] = useState(user.goals || ['bakar-lemak'])
  const [p, setP] = useState(getProfile)
  const [saved, setSaved] = useState(false)
  const [errors, setErrors] = useState({})
  const [confirmReset, setConfirmReset] = useState(false)
  const isMember = user.role !== 'admin'
  const set = (k, v) => { setP(s => ({ ...s, [k]: v })); setSaved(false) }
  const toggleInj = id => { setSaved(false); setP(s => {
    if (id === 'bebas') return { ...s, injuries: ['bebas'] }
    const cur = s.injuries.filter(x => x !== 'bebas'), out = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]
    return { ...s, injuries: out.length ? out : ['bebas'] }
  }) }

  function submit(e) {
    e.preventDefault()
    const er = {}
    if (nama.trim().length < 3) er.nama = 'Nama minimal 3 karakter.'
    if (isMember) {
      if (!(Number(p.age) >= 12 && Number(p.age) <= 90)) er.age = 'Usia 12-90 tahun.'
      if (!(Number(p.weightKg) >= 30 && Number(p.weightKg) <= 250)) er.weightKg = 'Berat 30-250 kg.'
      if (!(Number(p.heightCm) >= 100 && Number(p.heightCm) <= 250)) er.heightCm = 'Tinggi 100-250 cm.'
      if (p.targetWeight !== '' && !(Number(p.targetWeight) >= 30 && Number(p.targetWeight) <= 250)) er.targetWeight = 'Isi 30-250 kg.'
      if (!goals.length) er.goals = 'Pilih minimal satu target.'
    }
    setErrors(er); setSaved(false)
    if (Object.keys(er).length) return
    setUser({ ...user, nama: nama.trim(), goals })
    if (isMember) saveProfile({ ...p, age: Number(p.age), weightKg: Number(p.weightKg), heightCm: Number(p.heightCm), sessionMinutes: Number(p.sessionMinutes), targetSessions: Number(p.targetSessions) })
    setSaved(true)
  }

  return (
    <AppLayout>
      <h1 className="page-h">Profil kebugaran</h1>
      <p className="muted lead2">Rekomendasi program, estimasi kalori, dan isi latihan dihitung dari data ini. Setelah disimpan, semuanya ikut menyesuaikan.</p>
      <form className="panel profile" onSubmit={submit} noValidate>
        <Field label="Nama lengkap" icon={User} value={nama} onChange={e => { setNama(e.target.value); setSaved(false) }} error={errors.nama} />
        <Field label="Email" icon={Mail} value={user.email || ''} disabled readOnly />
        {isMember && <>
          <div className="two">
            <Field label="Usia (tahun)" type="number" value={p.age} onChange={e => set('age', e.target.value)} error={errors.age} />
            <div className="field"><div className="field-head"><label>Jenis kelamin</label></div>
              <div className="chips">{[['pria', 'Pria'], ['wanita', 'Wanita']].map(([v, t]) => <button key={v} type="button" className={p.gender === v ? 'on' : ''} aria-pressed={p.gender === v} onClick={() => set('gender', v)}>{t}</button>)}</div></div>
          </div>
          <div className="two">
            <Field label="Berat badan (kg)" type="number" value={p.weightKg} onChange={e => set('weightKg', e.target.value)} error={errors.weightKg} />
            <Field label="Tinggi badan (cm)" type="number" value={p.heightCm} onChange={e => set('heightCm', e.target.value)} error={errors.heightCm} />
          </div>
          <Field label="Target berat badan (kg, opsional)" type="number" value={p.targetWeight} placeholder="Contoh: 65" onChange={e => set('targetWeight', e.target.value)} error={errors.targetWeight} />
          <p className="fl">Tingkat pengalaman</p>
          <Chips options={EXPERIENCE} isOn={id => p.experience === id} onPick={id => set('experience', id)} />
          <p className="fl">Target utama</p>
          <Chips options={GOALS} isOn={id => goals.includes(id)} onPick={id => { setSaved(false); setGoals(g => (g.includes(id) ? g.filter(x => x !== id) : [...g, id])) }} />
          {errors.goals && <p className="field-error" role="alert">{errors.goals}</p>}
          <p className="fl">Hari latihan per minggu</p>
          <Chips options={[2, 3, 4, 5, 6].map(d => [d, `${d} hari`])} isOn={id => Number(p.targetSessions) === id} onPick={id => set('targetSessions', id)} />
          <p className="fl">Durasi sesi</p>
          <Chips options={[15, 20, 30, 45].map(m => [m, `${m} menit`])} isOn={id => Number(p.sessionMinutes) === id} onPick={id => set('sessionMinutes', id)} />
          <p className="fl">Keluhan atau riwayat cedera</p>
          <Chips options={INJURIES} isOn={id => p.injuries.includes(id)} onPick={toggleInj} />
        </>}
        <div className="savebar-i">
          <button className="btn btn-primary" type="submit">Simpan perubahan</button>
          {saved && <span className="accent small" role="status">Tersimpan. Katalog dan latihan sudah menyesuaikan.</span>}
        </div>
      </form>

      {isMember && <section className="panel">
        <h2 className="h3">Penyesuaian latihan yang aktif untuk Anda</h2>
        <ul className="adapt">{describeAdaptations(p).map(l => <li key={l}>{l}</li>)}</ul>
        <p className="small muted">Ringkasan ini mengikuti pilihan yang tersimpan, bukan yang sedang Anda ubah di form.</p>
      </section>}

      <section className="panel">
        <h2 className="h3">Akun & data</h2>
        <div className="hero-actions" style={{ marginTop: 14 }}>
          <button className="btn btn-ghost" onClick={() => { logout(); nav('/') }}>Keluar dari akun</button>
          {confirmReset
            ? <span className="confirm">Hapus semua riwayat latihan? <button className="btn btn-ghost danger" onClick={() => { clearHistory(); setConfirmReset(false) }}>Ya, hapus</button><button className="btn btn-ghost" onClick={() => setConfirmReset(false)}>Batal</button></span>
            : <button className="btn btn-ghost danger" onClick={() => setConfirmReset(true)}>Hapus riwayat latihan</button>}
        </div>
      </section>
    </AppLayout>
  )
}
