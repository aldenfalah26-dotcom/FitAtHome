import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Play, Bookmark, CalendarPlus, Square, Layers, Droplets, ShieldAlert } from 'lucide-react'
import AppLayout from '../components/AppLayout.jsx'
import Thumb from '../components/Thumb.jsx'
import { getProgram, equipment } from '../data/programs.js'
import { getProfile } from '../lib/profile.js'
import { adaptPhases, estimate, describeAdaptations } from '../lib/personalize.js'
import { buildSteps } from '../lib/steps.js'
import { getSaved, toggleSaved } from '../lib/saved.js'
import { addSchedule, getSchedule, removeSchedule, fmtAt } from '../lib/schedule.js'
import { slugify } from '../lib/slug.js'

const eqIcons = [Square, Layers, Droplets]

export default function ProgramDetail() {
  const { slug } = useParams()
  const p = getProgram(slug)
  const [saved, setSaved] = useState(() => getSaved().includes(slug))
  const [showSch, setShowSch] = useState(false)
  const [at, setAt] = useState('')
  const [schErr, setSchErr] = useState('')
  const [, bump] = useState(0)
  if (!p) return <AppLayout><div className="panel empty"><p>Program tidak ditemukan.</p><Link to="/katalog" className="btn btn-ghost">Kembali ke katalog</Link></div></AppLayout>
  const profile = getProfile()
  const phases = adaptPhases(profile, p)
  const est = estimate(p, profile)
  const steps = buildSteps(phases)
  const mins = id => Math.max(1, Math.round(steps.filter(x => x.phaseId === id).reduce((a, x) => a + x.seconds, 0) / 60))
  const split = [['Pemanasan', mins(1), 'warm'], ['Sirkuit inti', mins(2), 'main'], ['Pendinginan', mins(3), 'cool']]
  const splitTotal = split.reduce((a, x) => a + x[1], 0)
  const moveCount = phases.reduce((n, ph) => n + ph.moves.length, 0)
  let n = 0
  return (
    <AppLayout>
      <p className="crumb"><Link to="/katalog">Katalog Program</Link> / <b>{p.title}</b></p>
      <section className="detail-hero panel" style={{ backgroundImage: `linear-gradient(90deg, rgba(13,14,13,.92) 35%, rgba(13,14,13,.55)), url(${p.imageUrl || `/images/programs/${p.slug}.jpg`})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="tags"><span className="lvl menengah">{p.level}</span><span className="tag-s">{p.focus[0]}</span><span className="tag-s ok">Tanpa alat</span></div>
        <h1>{p.title}</h1>
        <p className="muted">{p.desc}</p>
        <dl className="hero-facts">
          <div><dt>Durasi untuk Anda</dt><dd>{est.minutes} menit</dd></div>
          <div><dt>Estimasi kalori</dt><dd>~{est.kcal} kkal</dd></div>
          <div><dt>Struktur</dt><dd>{p.count}</dd></div>
          <div><dt>Peralatan</dt><dd>Tanpa alat</dd></div>
        </dl>
        <div className="hero-actions">
          <Link to={`/program/${p.slug}/kalibrasi`} className="btn btn-primary btn-lg"><Play size={16} /> Mulai latihan sekarang</Link>
          <button className={'btn btn-ghost' + (saved ? ' is-on' : '')} aria-pressed={saved} onClick={() => { toggleSaved(slug); setSaved(v => !v) }}><Bookmark size={15} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Tersimpan' : 'Simpan sesi'}</button>
          <button className="btn btn-ghost" aria-expanded={showSch} onClick={() => setShowSch(v => !v)}><CalendarPlus size={15} /> Jadwalkan</button>
        </div>
        {showSch && (
          <div className="sch-panel">
            <label className="mf">Pilih tanggal dan jam latihan<input type="datetime-local" value={at} onChange={e => { setAt(e.target.value); setSchErr('') }} /></label>
            <button className="btn btn-primary" onClick={() => {
              if (!at || new Date(at).getTime() < Date.now()) return setSchErr('Pilih waktu di masa depan.')
              addSchedule({ slug, title: p.title, at }); setAt(''); setShowSch(false); bump(n => n + 1)
            }}>Simpan jadwal</button>
            {schErr && <p className="field-error" role="alert">{schErr}</p>}
          </div>
        )}
        {getSchedule().filter(x => x.slug === slug && new Date(x.at) >= new Date()).map(x => (
          <p key={x.id} className="small sch-item"><CalendarPlus size={13} /> Terjadwal: <b>{fmtAt(x.at)}</b> <button className="link-btn" onClick={() => { removeSchedule(x.id); bump(n => n + 1) }}>Batalkan</button></p>))}
      </section>

      <div className="detail-grid">
        <div>
          <section className="panel">
            <div className="row"><h2 className="h3">Kesiapan & kebutuhan ruang</h2><span className="muted small">Latihan bebas hambatan</span></div>
            <div className="eq-grid">{equipment.map((e, i) => { const I = eqIcons[i]; return <div key={e.title} className="eq"><I size={18} /><b>{e.title}</b><p className="muted">{e.text}</p></div> })}</div>
          </section>

          <div className="row struct-head"><h2>Struktur latihan & rangkaian gerakan</h2><span className="chip-s">{moveCount} gerakan</span></div>
          {phases.map(ph => (
            <section key={ph.id} className="phase">
              <header className={'phase-h ' + ph.tone}><b>Fase {ph.id}: {ph.name}</b><span className="muted small">{ph.note}</span><span className="small total">{ph.total}</span></header>
              {ph.moves.map(m => { n += 1; return (
                <div key={m.name} className="move">
                  <Thumb index={n} className="move-thumb" src={`/images/moves/${slugify(m.name)}.jpg`} alt={m.name} />
                  <div className="move-body">
                    <div className="row"><h3>{m.name} {m.adapted && <span className="lvl menengah">Disesuaikan</span>} {m.max && <span className="lvl lanjutan">Maksimal</span>}</h3><b className={'secs ' + ph.tone}>{m.secs} {m.rest && <small>/ {m.rest}</small>}</b></div>
                    <p className="small muted">{m.muscles}{m.adapted ? ` · pengganti ${m.origName}` : ''}</p>
                    <p className="tip">Tips: {m.tip}</p>
                  </div>
                </div>) })}
            </section>
          ))}
        </div>

        <aside>
          <section className="panel">
            <div className="row"><span className="kicker">Metrik & target sesi</span></div>
            <p className="big">{est.kcal}<small> kkal target</small></p>
            <p className="muted small">Estimasi untuk berat {profile.weightKg || 70} kg sesuai profil Anda.</p>
            {split.map(([label, min, tone]) => (
              <div key={label} className="split"><div className="row small"><span>{label}</span><b>{min} mnt</b></div><div className="bar"><i className={tone} style={{ width: `${(min / splitTotal) * 100}%` }} /></div></div>
            ))}
          </section>
          <section className="panel">
            <span className="kicker">Penyesuaian untuk Anda</span>
            <ul className="adapt">{describeAdaptations(profile, p).map(l => <li key={l}>{l}</li>)}</ul>
            <Link to="/profil" className="small accent">Ubah di Profil</Link>
          </section>
          <section className="panel safe"><ShieldAlert size={18} /><p className="small">Hentikan latihan jika merasa pusing, nyeri tajam, atau sesak. Istirahat dan minum air sebelum melanjutkan.</p></section>
        </aside>
      </div>
    </AppLayout>
  )
}
