import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import Logo from '../components/Logo.jsx'
import Field from '../components/Field.jsx'
import { getUser, setUser } from '../lib/auth.js'
import { getProfile, saveProfile } from '../lib/profile.js'

const EXPERIENCE = [['pemula', 'Pemula', 'Baru mulai atau lama tidak berolahraga.'], ['menengah', 'Menengah', 'Rutin berolahraga 1-3 bulan terakhir.'], ['lanjutan', 'Lanjutan', 'Terbiasa latihan intens secara konsisten.']]
const GOALS = [['bakar-lemak', 'Bakar lemak'], ['bentuk-otot', 'Bentuk otot'], ['mobilitas', 'Mobilitas']]
const INJURIES = [['bebas', 'Tidak ada keluhan'], ['lutut', 'Lutut'], ['punggung', 'Punggung bawah'], ['bahu', 'Bahu'], ['pergelangan', 'Pergelangan tangan/kaki']]
const MINUTES = [15, 20, 30, 45]
const DAYS = [2, 3, 4, 5, 6]

export default function Onboarding() {
  const nav = useNavigate()
  const user = getUser()
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState({})
  const [p, setP] = useState(() => { const x = getProfile(); return { ...x, injuries: x.injuries } })
  const [goals, setGoals] = useState(user.goals?.length ? user.goals : ['bakar-lemak'])
  const set = (k, v) => setP(s => ({ ...s, [k]: v }))
  const toggleInj = id => setP(s => {
    if (id === 'bebas') return { ...s, injuries: ['bebas'] }
    const cur = s.injuries.filter(x => x !== 'bebas')
    const out = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]
    return { ...s, injuries: out.length ? out : ['bebas'] }
  })

  function validate() {
    const er = {}
    if (step === 0) {
      if (!(Number(p.age) >= 12 && Number(p.age) <= 90)) er.age = 'Usia 12-90 tahun.'
      if (!p.gender) er.gender = 'Pilih jenis kelamin.'
      if (!(Number(p.weightKg) >= 30 && Number(p.weightKg) <= 250)) er.weightKg = 'Berat 30-250 kg.'
      if (!(Number(p.heightCm) >= 100 && Number(p.heightCm) <= 250)) er.heightCm = 'Tinggi 100-250 cm.'
    }
    if (step === 1 && !goals.length) er.goals = 'Pilih minimal satu target.'
    setErrors(er)
    return !Object.keys(er).length
  }
  function next() { if (validate()) setStep(s => s + 1) }
  function finish() {
    saveProfile({ ...p, age: Number(p.age), weightKg: Number(p.weightKg), heightCm: Number(p.heightCm), startWeight: p.startWeight || Number(p.weightKg), onboarded: true })
    setUser({ ...user, goals })
    nav('/katalog')
  }
  const age = Number(p.age)
  const bmi = Number(p.weightKg) && Number(p.heightCm) ? Number(p.weightKg) / Math.pow(Number(p.heightCm) / 100, 2) : 0

  return (
    <div className="onb">
      <header className="container onb-top"><Logo /><span className="muted small">Langkah {step + 1} dari 3</span></header>
      <main className="onb-card panel">
        <div className="steps" aria-hidden="true">{[0, 1, 2].map(i => <i key={i} className={i <= step ? 'on' : ''} />)}</div>

        {step === 0 && <>
          <h1>Kenali tubuh Anda</h1>
          <p className="muted sub">Data ini dipakai untuk menghitung estimasi kalori dan menyesuaikan latihan. Bisa diubah kapan saja di Profil.</p>
          <div className="two">
            <Field label="Usia (tahun)" type="number" value={p.age} onChange={e => set('age', e.target.value)} error={errors.age} placeholder="Contoh: 24" />
            <div className="field"><div className="field-head"><label>Jenis kelamin</label></div>
              <div className="chips">{[['pria', 'Pria'], ['wanita', 'Wanita']].map(([v, t]) => <button key={v} type="button" className={p.gender === v ? 'on' : ''} aria-pressed={p.gender === v} onClick={() => set('gender', v)}>{t}</button>)}</div>
              {errors.gender && <p className="field-error" role="alert">{errors.gender}</p>}</div>
          </div>
          <div className="two">
            <Field label="Berat badan (kg)" type="number" value={p.weightKg} onChange={e => set('weightKg', e.target.value)} error={errors.weightKg} placeholder="Contoh: 68" />
            <Field label="Tinggi badan (cm)" type="number" value={p.heightCm} onChange={e => set('heightCm', e.target.value)} error={errors.heightCm} placeholder="Contoh: 170" />
          </div>
          {bmi > 0 && <p className="small muted">Indeks massa tubuh: <b className="accent">{bmi.toFixed(1)}</b></p>}
          {age > 0 && (age < 16 || age > 60) && <p className="note panel small">Pada usia ini, sebaiknya konsultasikan dengan dokter sebelum memulai latihan intens.</p>}
        </>}

        {step === 1 && <>
          <h1>Level dan target latihan</h1>
          <p className="muted sub">Latihan akan disesuaikan dengan pengalaman dan waktu yang Anda punya.</p>
          <p className="fl">Tingkat pengalaman</p>
          <div className="exp-grid">{EXPERIENCE.map(([v, t, d]) => <button key={v} type="button" className={'goal' + (p.experience === v ? ' on' : '')} aria-pressed={p.experience === v} onClick={() => set('experience', v)}><strong>{t}</strong><small>{d}</small></button>)}</div>
          <p className="fl">Target utama (boleh lebih dari satu)</p>
          <div className="chips wrap">{GOALS.map(([id, t]) => { const on = goals.includes(id); return <button key={id} type="button" className={on ? 'on' : ''} aria-pressed={on} onClick={() => setGoals(g => (on ? g.filter(x => x !== id) : [...g, id]))}>{on && <Check size={13} />} {t}</button> })}</div>
          {errors.goals && <p className="field-error" role="alert">{errors.goals}</p>}
          <p className="fl">Hari latihan per minggu</p>
          <div className="chips">{DAYS.map(d => <button key={d} type="button" className={Number(p.targetSessions) === d ? 'on' : ''} aria-pressed={Number(p.targetSessions) === d} onClick={() => set('targetSessions', d)}>{d} hari</button>)}</div>
          <p className="fl">Durasi sesi yang diinginkan</p>
          <div className="chips">{MINUTES.map(m => <button key={m} type="button" className={Number(p.sessionMinutes) === m ? 'on' : ''} aria-pressed={Number(p.sessionMinutes) === m} onClick={() => set('sessionMinutes', m)}>{m} menit</button>)}</div>
        </>}

        {step === 2 && <>
          <h1>Keluhan atau riwayat cedera</h1>
          <p className="muted sub">Gerakan yang membebani area tersebut akan diganti versi yang lebih ringan. Boleh pilih lebih dari satu.</p>
          <div className="chips wrap">{INJURIES.map(([id, t]) => { const on = p.injuries.includes(id); return <button key={id} type="button" className={on ? 'on' : ''} aria-pressed={on} onClick={() => toggleInj(id)}>{on && <Check size={13} />} {t}</button> })}</div>
          <p className="note panel small">FitAtHome bukan pengganti saran dokter. Jika keluhan Anda berat atau terus berulang, konsultasikan dengan tenaga medis sebelum berlatih.</p>
        </>}

        <div className="onb-actions">
          {step > 0 ? <button type="button" className="btn btn-ghost" onClick={() => setStep(s => s - 1)}><ArrowLeft size={15} /> Kembali</button> : <span />}
          {step < 2 ? <button type="button" className="btn btn-primary btn-lg" onClick={next}>Lanjut <ArrowRight size={16} /></button>
            : <button type="button" className="btn btn-primary btn-lg" onClick={finish}>Selesai & lihat program <ArrowRight size={16} /></button>}
        </div>
      </main>
    </div>
  )
}
