import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Play, Bookmark, SlidersHorizontal, RotateCcw, Sparkles, Zap, ListChecks } from 'lucide-react'
import AppLayout from '../components/AppLayout.jsx'
import Thumb from '../components/Thumb.jsx'
import MoveVisual from '../components/MoveVisual.jsx'
import { getPrograms, getPhases } from '../data/programs.js'
import { personalize } from '../lib/personalize.js'
import { getUser } from '../lib/auth.js'
import { getSaved, toggleSaved } from '../lib/saved.js'
import { getProfile } from '../lib/profile.js'
import { weekSummary } from '../lib/history.js'

const levels = ['Semua', 'Pemula', 'Menengah', 'Lanjutan']
const durations = [['Semua', null], ['< 15 mnt', m => m < 15], ['15-30 mnt', m => m >= 15 && m <= 30], ['30+ mnt', m => m > 30]]
const focuses = ['Semua', 'HIIT & Kardio', 'Kekuatan Inti', 'Bakar Lemak', 'Mobilitas']

function Chips({ options, value, onChange }) {
  return <div className="chips">{options.map(o => <button key={o} type="button" className={value === o ? 'on' : ''} aria-pressed={value === o} onClick={() => onChange(o)}>{o}</button>)}</div>
}
// Gerakan wakil program untuk kartu katalog. Data contoh memakai urutan gerakan yang sama untuk semua program,
// jadi wakilnya dipilih menurut tema program; program baru dari admin dipilih lewat fokusnya.
const HERO_BY_SLUG = {
  'hiit-kardio-pembakar-kalori': 'Jumping Jacks',
  'penguatan-otot-perut-inti': 'Plank dari Lutut',
  'tabata-extreme-challenge': 'Explosive Burpees',
  'morning-flow-core-activation': 'Arm Circles & Rotasi Bahu',
  'explosive-lower-body-calisthenics': 'Power Squat Jumps',
  'total-mobility-posture-correction': 'Seated Hamstring & Calf Stretch',
}
const HERO_BY_FOCUS = [['Mobilitas', 'Arm Circles & Rotasi Bahu'], ['Kekuatan Inti', 'Plank dari Lutut'], ['HIIT & Kardio', 'Jumping Jacks'], ['Bakar Lemak', 'Power Squat Jumps']]
const heroMove = p => {
  if (HERO_BY_SLUG[p.slug]) return HERO_BY_SLUG[p.slug]
  const hit = HERO_BY_FOCUS.find(([f]) => (p.focus || []).includes(f))
  if (hit) return hit[1]
  const ph = getPhases(p)
  return ((ph.find(f => f.id === 2) || ph[0])?.moves || [])[0]?.name
}

export default function Catalog() {
  const user = getUser()
  const profile = getProfile()
  const programs = useMemo(() => personalize(getPrograms().filter(p => p.status === 'publik'), getProfile(), getUser()?.goals), [])
  const week = weekSummary(0)
  const target = profile.targetSessions
  const pct = Math.min(100, Math.round((week.sessions / target) * 100))
  const first = (user?.nama || 'Rian').split(' ')[0]
  const rec = programs[0]
  const [q, setQ] = useState('')
  const [level, setLevel] = useState('Semua')
  const [dur, setDur] = useState('Semua')
  const [focus, setFocus] = useState('Semua')
  const [saved, setSaved] = useState(getSaved)
  const [onlySaved, setOnlySaved] = useState(false)

  const list = useMemo(() => {
    const test = durations.find(d => d[0] === dur)[1]
    const s = q.trim().toLowerCase()
    return programs.filter(p =>
      (level === 'Semua' || p.level === level) &&
      (!test || test(p.est.minutes)) &&
      (focus === 'Semua' || p.focus.includes(focus)) && (!onlySaved || saved.includes(p.slug)) &&
      (!s || (p.title + ' ' + p.desc + ' ' + p.focus.join(' ')).toLowerCase().includes(s)))
  }, [q, level, dur, focus, programs, onlySaved, saved])
  const reset = () => { setQ(''); setLevel('Semua'); setDur('Semua'); setFocus('Semua'); setOnlySaved(false) }

  return (
    <AppLayout>
      <div className="cat-top">
        <section className="panel cat-hero">
          <p className="kicker"><Zap size={13} /> Siap latihan</p>
          <h1>Mulai latihan hari ini, {first}!</h1>
          <p className="muted">Program diurutkan sesuai level, target, durasi, dan kondisi Anda.</p>
          <label className="search"><Search size={16} />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Cari program, fokus otot, atau durasi (cth: HIIT, perut)" aria-label="Cari program" />
          </label>
        </section>
        <section className="panel weekly">
          <div className="row"><span className="kicker">Target mingguan</span><span className="badge">{pct}% tercapai</span></div>
          <p className="big">{week.sessions}<small>/{target}</small></p>
          <p className="muted">Sesi latihan dalam 7 hari terakhir{week.sessions < target ? ` · ${target - week.sessions} sesi lagi menuju target` : ' · target tercapai'}</p>
          <div className="bar"><i style={{ width: `${pct}%` }} /></div>
        </section>
      </div>

      <section className="panel rec">
        <div className="rec-icon"><Sparkles size={20} /></div>
        <div className="rec-body">
          <p><span className="badge">Rekomendasi untuk Anda</span> <span className="muted small">Sesuai profil dan target latihan Anda</span></p>
          <h2>{rec.title}</h2>
          <p className="muted">{rec.desc}</p>
        </div>
        <div className="rec-meta"><div><b>{rec.est.minutes} mnt</b><small>Durasi</small></div><div><b className="accent">{rec.est.kcal} kal</b><small>Estimasi</small></div></div>
        <Link to={`/program/${rec.slug}`} className="btn btn-primary">Lihat program <Play size={14} /></Link>
      </section>

      <section className="panel filters">
        <div className="row"><h3><SlidersHorizontal size={15} /> Filter katalog</h3><button type="button" className="link-btn" onClick={reset}><RotateCcw size={13} /> Reset filter</button></div>
        <div className="filter-grid">
          <div><p className="fl">Tingkat kesulitan</p><Chips options={levels} value={level} onChange={setLevel} /></div>
          <div><p className="fl">Durasi waktu</p><Chips options={durations.map(d => d[0])} value={dur} onChange={setDur} /></div>
          <div><p className="fl">Target fokus</p><Chips options={focuses} value={focus} onChange={setFocus} /></div>
        </div>
      </section>

      <div className="row count"><p><b>{list.length}</b> program latihan ditemukan</p><button type="button" className={'chip-s' + (onlySaved ? ' on' : '')} aria-pressed={onlySaved} onClick={() => setOnlySaved(v => !v)}>Hanya yang tersimpan ({saved.length})</button></div>
      {list.length === 0 ? (
        <div className="panel empty"><p>Tidak ada program yang cocok. Coba ubah kata kunci atau atur ulang filter.</p><button className="btn btn-ghost" onClick={reset}>Reset filter</button></div>
      ) : (
        <div className="card-grid">
          {list.map((p, i) => (
            <article key={p.slug} className="pcard">
              <div className="pcard-img">{p.imageUrl
                ? <Thumb index={i} src={p.imageUrl} alt={p.title} />
                : <div className="pcard-anim"><MoveVisual name={heroMove(p)} /></div>}
                <span className={'lvl ' + p.level.toLowerCase()}>{p.level}</span><span className="noeq">Tanpa alat</span>
                <span className="cnt"><ListChecks size={12} /> {p.count}</span></div>
              <h3>{p.title}</h3>
              {p.fit && <span className={'fit ' + p.fit.tone}>{p.fit.text}</span>}
              <p className="muted clamp">{p.desc}</p>
              <div className="pstats"><div><small>Durasi</small><b>{p.est.minutes} Mnt</b></div><div><small>Kalori</small><b className="accent">{p.est.kcal} Kal</b></div></div>
              <div className="pactions">
                <Link to={`/program/${p.slug}`} className="btn btn-primary btn-block"><Play size={14} /> Mulai latihan</Link>
                <button type="button" className={'icon-btn' + (saved.includes(p.slug) ? ' on' : '')} aria-pressed={saved.includes(p.slug)} aria-label="Simpan program"
                  onClick={() => setSaved(toggleSaved(p.slug))}><Bookmark size={16} /></button>
              </div>
            </article>
          ))}
        </div>
      )}
    </AppLayout>
  )
}