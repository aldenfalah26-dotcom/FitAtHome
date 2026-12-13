import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react'
import AppLayout from '../components/AppLayout.jsx'
import { getProgram } from '../data/programs.js'
import { getProfile, saveProfile } from '../lib/profile.js'
import { estimate } from '../lib/personalize.js'

const energy = [[1, 'Lemas'], [2, 'Lelah'], [3, 'Moderat'], [4, 'Bugar'], [5, 'Prima']]
const injuries = [['bebas', 'Bebas cedera'], ['lutut', 'Lutut kiri/kanan'], ['punggung', 'Punggung bawah'], ['bahu', 'Bahu'], ['pergelangan', 'Pergelangan kaki']]
const goals = [['bakar-lemak', 'Bakar lemak', 'Pembakaran kalori maksimal dengan interval intens.'], ['stamina', 'Stamina kardio', 'Meningkatkan daya tahan jantung dan napas.'], ['active-flow', 'Active flow', 'Intensitas rendah-sedang untuk sirkulasi dan sendi.']]
const LB = 2.20462

export default function Calibration() {
  const profile = getProfile()
  const { slug } = useParams()
  const nav = useNavigate()
  const p = getProgram(slug)
  const [unit, setUnit] = useState('kg')
  const [weight, setWeight] = useState(String(profile.weightKg || ''))
  const [height, setHeight] = useState(String(profile.heightCm || ''))
  const [lvl, setLvl] = useState(5)
  const [inj, setInj] = useState(profile.injuries)
  const [goal, setGoal] = useState('bakar-lemak')
  const [saveBase, setSaveBase] = useState(true)
  if (!p) return <AppLayout><div className="panel empty"><p>Program tidak ditemukan.</p><Link to="/katalog" className="btn btn-ghost">Kembali ke katalog</Link></div></AppLayout>

  const w = parseFloat(weight) || 0
  const kg = unit === 'kg' ? w : w / LB
  const h = parseFloat(height) || 0
  const validBody = kg >= 30 && kg <= 250 && h >= 100 && h <= 250
  const bmi = validBody ? kg / Math.pow(h / 100, 2) : 0
  const bmiLabel = bmi < 18.5 ? 'Di bawah ideal' : bmi < 25 ? 'Ideal & sehat' : bmi < 30 ? 'Di atas ideal' : 'Obesitas'
  const sessProfile = { ...profile, weightKg: kg, injuries: inj }
  const kcal = validBody ? estimate(p, sessProfile).kcal : 0
  const diff = validBody ? kcal - estimate(p, { ...sessProfile, weightKg: 65 }).kcal : 0
  const problems = inj.filter(i => i !== 'bebas').length
  const score = Math.max(0, Math.min(100, 50 + lvl * 8 - problems * 6))
  const ready = score >= 85 ? 'Prima' : score >= 65 ? 'Baik' : 'Perlu hati-hati'

  const toggleUnit = u => { if (u === unit) return; setWeight(u === 'lbs' ? (kg * LB).toFixed(1) : (w / LB).toFixed(1)); setUnit(u) }
  const toggleInj = id => setInj(cur => {
    if (id === 'bebas') return ['bebas']
    const next = cur.filter(x => x !== 'bebas')
    const out = next.includes(id) ? next.filter(x => x !== id) : [...next, id]
    return out.length ? out : ['bebas']
  })
  function save() {
    if (!validBody) return
    if (saveBase) saveProfile({ ...profile, weightKg: +kg.toFixed(1), heightCm: h })
    localStorage.setItem('fitathome:session', JSON.stringify({ slug, kg, energy: lvl, injuries: inj, goal }))
    nav('/latihan')
  }

  return (
    <AppLayout>
      <p className="crumb"><Link to="/katalog">Katalog Program</Link> / <Link to={`/program/${slug}`}>{p.title}</Link> / <b>Kalibrasi</b></p>
      <span className="kicker">Langkah 1 dari 2</span>
      <h1 className="page-h">Kalibrasi data & kesiapan fisik</h1>
      <p className="muted lead2">Isi data tubuh dan kondisi Anda hari ini agar estimasi kalori dan program sesuai sebelum sesi dimulai.</p>

      <div className="detail-grid">
        <div className="stack">
          <section className="panel step">
            <h2 className="h3">1. Data tubuh</h2>
            <p className="small muted">Terisi dari profil Anda. Ubah bila berat badan Anda berbeda hari ini.</p>
            <div className="two">
              <div className="inbox">
                <div className="row"><label htmlFor="w">Berat badan saat ini</label>
                  <div className="seg">{['kg', 'lbs'].map(u => <button key={u} type="button" className={unit === u ? 'on' : ''} onClick={() => toggleUnit(u)}>{u.toUpperCase()}</button>)}</div></div>
                <div className="bignum"><input id="w" inputMode="decimal" value={weight} onChange={e => setWeight(e.target.value)} /><span>{unit}</span></div>
              </div>
              <div className="inbox">
                <label htmlFor="h">Tinggi badan</label>
                <div className="bignum"><input id="h" inputMode="numeric" value={height} onChange={e => setHeight(e.target.value)} /><span>cm</span></div>
                <p className="small muted">Indeks massa tubuh: <b className="accent">{validBody ? `${bmi.toFixed(1)} · ${bmiLabel}` : '-'}</b></p>
              </div>
            </div>
            {!validBody && <p className="field-error" role="alert">Isi berat 30-250 kg dan tinggi 100-250 cm dengan benar.</p>}
          </section>

          <section className="panel step">
            <div className="row"><h2 className="h3">2. Kesiapan hari ini</h2><span className="badge">Skor kesiapan: {score}%</span></div>
            <p className="fl">Bagaimana tingkat energi Anda saat ini?</p>
            <div className="seg5">{energy.map(([n, t]) => <button key={n} type="button" className={lvl === n ? 'on' : ''} aria-pressed={lvl === n} onClick={() => setLvl(n)}><b>{n}</b><small>{t}</small></button>)}</div>
            <p className="fl">Ada bagian tubuh yang nyeri hari ini? (terisi dari profil, ubah bila perlu) <span className="muted small">(boleh pilih lebih dari satu)</span></p>
            <div className="chips wrap">{injuries.map(([id, t]) => <button key={id} type="button" className={inj.includes(id) ? 'on' : ''} aria-pressed={inj.includes(id)} onClick={() => toggleInj(id)}>{inj.includes(id) && <Check size={13} />} {t}</button>)}</div>
          </section>

          <section className="panel step">
            <h2 className="h3">3. Target sesi ini</h2>
            <div className="goal-grid">{goals.map(([id, t, d]) => (
              <button key={id} type="button" className={'goal' + (goal === id ? ' on' : '')} aria-pressed={goal === id} onClick={() => setGoal(id)}><strong>{t}</strong><small>{d}</small></button>))}</div>
          </section>

          <div className="panel savebar">
            <Link to={`/program/${slug}`} className="btn btn-ghost"><ArrowLeft size={15} /> Kembali</Link>
            <label className="check-row nm"><input type="checkbox" checked={saveBase} onChange={e => setSaveBase(e.target.checked)} /><span>Perbarui berat dan tinggi di profil saya saya</span></label>
            <button className="btn btn-primary btn-lg" disabled={!validBody} onClick={save}>Simpan data & mulai latihan <ArrowRight size={16} /></button>
          </div>
        </div>

        <aside>
          <section className="panel">
            <span className="kicker">Sesi terjadwal</span>
            <h3 className="sess">{p.title}</h3>
            <p className="muted small">{p.minutes} menit · Bodyweight (tanpa alat)</p>
          </section>
          <section className="panel">
            <span className="kicker">Proyeksi kalori sesi</span>
            <p className="big accent">{kcal || '-'}<small> kkal</small></p>
            <p className="muted small">{validBody ? `${diff >= 0 ? '+' : ''}${diff} kkal dibanding berat acuan 65 kg` : 'Lengkapi data tubuh untuk melihat estimasi.'}</p>
            <p className="muted small">Rumus: MET x 3,5 x berat / 200 x durasi. Hasilnya perkiraan, bukan angka medis.</p>
          </section>
          <section className="panel ready"><div className="score">{score}</div><div><b>Skor kesiapan: {ready}</b><p className="muted small">{score >= 85 ? 'Kondisi Anda siap untuk menjalankan seluruh interval.' : 'Kurangi intensitas dan dengarkan tubuh Anda selama sesi.'}</p></div></section>
          <section className="panel safe"><ShieldCheck size={18} /><p className="small">Siapkan air minum di dekat matras. Jeda segera jika pusing atau napas tidak kunjung pulih saat istirahat.</p></section>
        </aside>
      </div>
    </AppLayout>
  )
}
