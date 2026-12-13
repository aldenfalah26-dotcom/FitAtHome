import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pause, Play, SkipForward, X, RotateCcw, Maximize, Volume2, Check, Clock, Flame, Layers, Timer as TimerIcon, RefreshCw } from 'lucide-react'
import AppLayout from '../components/AppLayout.jsx'
import Thumb from '../components/Thumb.jsx'
import { getProgram, getPrograms } from '../data/programs.js'
import { getProfile } from '../lib/profile.js'
import { adaptPhases } from '../lib/personalize.js'
import { slugify } from '../lib/slug.js'
import { buildSteps, fmt } from '../lib/steps.js'
import { unlockAudio, beep } from '../lib/beep.js'
import { addSession } from '../lib/history.js'
import { REST_MET } from '../lib/calories.js'

const R = 92, C = 2 * Math.PI * R

function loadSession() {
  try { return JSON.parse(localStorage.getItem('fitathome:session')) } catch { return null }
}

export default function Player() {
  const sess = useMemo(loadSession, [])
  const program = getProgram(sess?.slug) || getPrograms()[0]
  const profile = useMemo(getProfile, [])
  const kg = sess?.kg || Number(profile.weightKg) || 70
  const steps = useMemo(() => buildSteps(adaptPhases({ ...profile, injuries: sess?.injuries || profile.injuries }, program)), [])
  const workSteps = steps.filter(s => s.type === 'work')

  const [idx, setIdx] = useState(0)
  const [remaining, setRemaining] = useState(steps[0].seconds * 1000)
  const [running, setRunning] = useState(false)
  const [started, setStarted] = useState(false)
  const [ended, setEnded] = useState(null) // null | { completed }
  const [kcal, setKcal] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [audioOn, setAudioOn] = useState(true)
  const [volume, setVolume] = useState(80)
  const [confirmEnd, setConfirmEnd] = useState(false)

  const r = useRef({ idx: 0, endAt: 0, rem: steps[0].seconds * 1000, last: 0, kcal: 0, elapsed: 0, lastBeep: -1, audio: true, vol: 0.8, ended: false })
  const worker = useRef(null)
  const wrap = useRef(null)
  r.current.audio = audioOn
  r.current.vol = volume / 100

  const sound = o => { if (r.current.audio) beep({ ...o, volume: r.current.vol }) }

  function save(completed) {
    if (r.current.ended) return
    r.current.ended = true
    if (r.current.elapsed >= 30 || completed) addSession({ slug: program.slug, title: program.title, kcal: Math.round(r.current.kcal), seconds: Math.round(r.current.elapsed), completed })
    worker.current?.postMessage('stop')
    setRunning(false); setEnded({ completed }); setConfirmEnd(false)
  }
  function goTo(i) {
    const s = r.current
    if (i >= steps.length) { setKcal(Math.round(s.kcal)); return save(true) }
    s.idx = i; s.rem = steps[i].seconds * 1000; s.endAt = Date.now() + s.rem; s.lastBeep = -1
    setIdx(i); setRemaining(s.rem)
    sound({ freq: 990, ms: 300 })
  }
  function tick() {
    const s = r.current, now = Date.now()
    const dt = Math.min((now - s.last) / 1000, 2)
    s.last = now
    const met = steps[s.idx].type === 'work' ? program.met : REST_MET
    s.kcal += (dt * met * 3.5 * kg) / 200 / 60
    s.elapsed += dt
    setKcal(s.kcal); setElapsed(s.elapsed)
    const left = s.endAt - now
    if (left <= 0) return goTo(s.idx + 1)
    s.rem = left; setRemaining(left)
    const sec = Math.ceil(left / 1000)
    if (sec <= 3 && sec !== s.lastBeep) { s.lastBeep = sec; sound({ freq: 660, ms: 120 }) }
  }
  const tickRef = useRef(tick); tickRef.current = tick

  useEffect(() => {
    const w = new Worker(new URL('../lib/timer.worker.js', import.meta.url), { type: 'module' })
    w.onmessage = () => tickRef.current()
    worker.current = w
    return () => { w.postMessage('stop'); w.terminate() }
  }, [])

  function toggle() {
    const s = r.current
    unlockAudio()
    if (running) { s.rem = s.endAt - Date.now(); worker.current.postMessage('stop'); setRunning(false); return }
    s.last = Date.now(); s.endAt = s.last + s.rem
    worker.current.postMessage('start'); setRunning(true)
    if (!started) { setStarted(true); sound({ freq: 990, ms: 300 }) }
  }
  function back10() {
    const s = r.current
    const cap = steps[s.idx].seconds * 1000
    if (running) { s.endAt = Math.min(s.endAt + 10000, Date.now() + cap) } else { s.rem = Math.min(s.rem + 10000, cap) }
    s.lastBeep = -1
    setRemaining(Math.min((running ? s.endAt - Date.now() : s.rem), cap))
  }
  const fullscreen = () => { if (document.fullscreenElement) document.exitFullscreen(); else wrap.current?.requestFullscreen?.() }

  const step = steps[idx]
  const isRest = step.type === 'rest'
  const nextWork = steps.slice(idx + 1).find(s => s.type === 'work')
  const shownMove = isRest ? nextWork : step
  const workDone = steps.slice(0, idx).filter(s => s.type === 'work').length
  const workNo = isRest ? workDone : workDone + 1
  const totalLeft = steps.slice(idx + 1).reduce((a, s) => a + s.seconds, 0) + remaining / 1000
  const progress = Math.min(1, remaining / (step.seconds * 1000))
  const hasRest = step.phaseId === 2
  const color = isRest ? '#5aa9ff' : 'var(--green)'

  if (ended) {
    return (
      <AppLayout>
        <section className="panel done">
          <span className="done-ico"><Check size={28} /></span>
          <h1>{ended.completed ? 'Latihan selesai!' : 'Latihan dihentikan'}</h1>
          <p className="muted">{program.title}</p>
          <div className="done-stats">
            <div><b>{Math.round(kcal)}</b><small>kkal terbakar (estimasi)</small></div>
            <div><b>{fmt(elapsed)}</b><small>waktu latihan</small></div>
          </div>
          <div className="hero-actions">
            <Link to="/dasbor" className="btn btn-primary">Lihat kemajuan</Link>
            <Link to="/katalog" className="btn btn-ghost">Kembali ke katalog</Link>
          </div>
        </section>
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <div ref={wrap} className="player">
        {!sess && <p className="note panel">Anda belum melakukan kalibrasi hari ini, jadi data profil dipakai. <Link to={`/program/${program.slug}/kalibrasi`} className="accent">Kalibrasi sekarang</Link></p>}

        <div className="p-stats">
          <div className="panel"><span className="kicker"><Flame size={13} /> Kalori terbakar</span><p className="big accent">{Math.round(kcal)}<small> kkal</small></p><p className="muted small">Estimasi berat {Math.round(kg)} kg</p></div>
          <div className="panel"><span className="kicker"><Layers size={13} /> Rangkaian gerakan</span><p className="big">{String(Math.min(workNo, workSteps.length)).padStart(2, '0')}<small> / {workSteps.length}</small></p>
            <div className="dots">{workSteps.map((_, i) => <i key={i} className={i < workDone ? 'on' : ''} />)}</div></div>
          <div className="panel"><span className="kicker"><Clock size={13} /> Sisa waktu total</span><p className="big">{fmt(totalLeft)}</p><p className="muted small">{program.title}</p></div>
        </div>

        <div className="p-grid">
          <div className="stack">
            <section className="panel stage">
              {program.videoUrl
                ? <video className="thumb-img stage-thumb" src={program.videoUrl} autoPlay loop muted playsInline />
                : <Thumb className="stage-thumb" index={workNo} src={shownMove ? `/images/moves/${slugify(shownMove.name)}.jpg` : undefined} alt={shownMove?.name} />}
              <div className="stage-over">
                <span className={'phase-tag' + (isRest ? ' rest' : '')}>{isRest ? 'Istirahat' : step.phaseName}</span>
                {nextWork && <div className="next"><small>Berikutnya</small><b>{nextWork.name}</b>{isRest && <em>Mulai dalam {fmt(remaining / 1000)}</em>}</div>}
              </div>
              <div className="bar stage-bar"><i style={{ width: `${((workDone) / workSteps.length) * 100}%` }} /></div>
            </section>

            <section className="panel move-info">
              <div className="row">
                <div>
                  <p className="small"><span className="lvl lanjutan inline">{isRest ? 'Istirahat' : step.phaseId === 2 ? 'Interval latihan' : step.phaseName}</span> {!isRest && step.adapted && <span className="lvl menengah inline">Disesuaikan untuk Anda</span>} {step.round && <span className="muted">{step.round}</span>}</p>
                  <h1>{isRest ? 'Bersiap untuk gerakan berikutnya' : step.name}</h1>
                  <p className="muted">{isRest ? (nextWork ? `Berikutnya: ${nextWork.name}. ${nextWork.tip}` : '') : step.tip}</p>
                </div>
                <button className="btn btn-ghost" onClick={fullscreen} aria-label="Layar penuh"><Maximize size={15} /> Layar penuh</button>
              </div>
            </section>

            <section className="panel controls">
              <button className="btn btn-ghost" onClick={back10} aria-label="Mundur 10 detik"><RotateCcw size={15} /> -10 detik</button>
              <button className="btn btn-primary btn-lg main-btn" onClick={toggle}>{running ? <><Pause size={18} /> Jeda latihan</> : <><Play size={18} /> {started ? 'Lanjutkan' : 'Mulai latihan'}</>}</button>
              <button className="btn btn-ghost" onClick={() => goTo(idx + 1)} disabled={!started}>Lewati <SkipForward size={15} /></button>
              {confirmEnd
                ? <span className="confirm">Akhiri sesi? <button className="btn btn-ghost danger" onClick={() => save(false)}>Ya, akhiri</button><button className="btn btn-ghost" onClick={() => setConfirmEnd(false)}>Batal</button></span>
                : <button className="btn btn-ghost danger" onClick={() => setConfirmEnd(true)} disabled={!started}><X size={15} /> Akhiri</button>}
            </section>
          </div>

          <aside className="stack">
            <section className="panel timer">
              <span className={'phase-tag' + (isRest ? ' rest' : '')}>{isRest ? 'Istirahat / rest' : 'Kerja'}</span>
              <div className="ring" role="timer" aria-live="off" aria-label={`${fmt(remaining / 1000)} tersisa`}>
                <svg viewBox="0 0 220 220"><circle cx="110" cy="110" r={R} className="ring-bg" />
                  <circle cx="110" cy="110" r={R} className="ring-fg" style={{ stroke: color, strokeDasharray: C, strokeDashoffset: C * (1 - progress) }} /></svg>
                <div className="ring-txt"><b style={{ color }}>{fmt(remaining / 1000)}</b><small>detik tersisa</small></div>
              </div>
              {hasRest && <div className="chips"><button type="button" className={!isRest ? 'on' : ''} tabIndex={-1}>Fase kerja ({steps.find(x => x.type === 'work' && x.phaseId === 2)?.seconds}s)</button><button type="button" className={isRest ? 'on' : ''} tabIndex={-1}>Fase istirahat ({steps.find(x => x.type === 'rest')?.seconds}s)</button></div>}
            </section>

            <section className="panel audio">
              <div className="row"><h3 className="h3"><Volume2 size={16} /> Audio</h3>
                <label className="switch-t"><input type="checkbox" checked={audioOn} onChange={e => setAudioOn(e.target.checked)} aria-label="Aktifkan bunyi beep" /><i /></label></div>
              <p className="muted small">Beep hitung mundur 3-2-1 dan penanda pergantian gerakan.</p>
              <label className="vol small">Volume <b>{volume}%</b><input type="range" min="0" max="100" value={volume} onChange={e => setVolume(+e.target.value)} disabled={!audioOn} /></label>
              <button className="link-btn" onClick={() => { unlockAudio(); beep({ volume: volume / 100 }) }} disabled={!audioOn}><RefreshCw size={12} /> Coba bunyi</button>
            </section>

            <section className="panel queue">
              <div className="row"><h3 className="h3">Antrean gerakan</h3><span className="badge">Total {Math.round(steps.reduce((a, s) => a + s.seconds, 0) / 60)} menit</span></div>
              <ul>
                {workSteps.map((s, i) => {
                  const state = i < workDone ? 'done' : (i === workDone && !isRest) || (isRest && i === workDone) ? 'now' : ''
                  return (
                    <li key={i} className={state}>
                      <span className="q-ico">{state === 'done' ? <Check size={14} /> : state === 'now' ? <TimerIcon size={14} /> : <Clock size={14} />}</span>
                      <span className="q-name"><b>{s.name}</b><small>{s.phaseName}</small></span>
                      <span className="q-t">{fmt(s.seconds)}</span>
                    </li>)
                })}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </AppLayout>
  )
}
