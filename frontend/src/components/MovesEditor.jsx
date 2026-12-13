import { useEffect, useRef, useState } from 'react'
import { X, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react'
import { getPhases } from '../data/programs.js'

const JOINTS = [['lutut', 'Lutut'], ['punggung', 'Punggung bawah'], ['bahu', 'Bahu'], ['pergelangan', 'Pergelangan']]
const toEdit = ph => ph.map(x => ({ ...x, moves: x.moves.map(m => ({
  name: m.name, secs: parseInt(m.secs, 10) || 30, rest: m.rest ? parseInt(m.rest, 10) : 20, muscles: m.muscles || '', tip: m.tip || '',
  joints: m.joints || [], altName: m.alt?.name || '', altTip: m.alt?.tip || '', max: !!m.max })) }))
const blank = { name: '', secs: 40, rest: 20, muscles: '', tip: '', joints: [], altName: '', altTip: '', max: false }

// Editor urutan gerakan per program (fase 1 pemanasan, fase 2 sirkuit inti, fase 3 pendinginan).
export default function MovesEditor({ program, onSave, onClose }) {
  const ref = useRef(null)
  const [ph, setPh] = useState(() => toEdit(getPhases(program)))
  const [error, setError] = useState('')
  useEffect(() => { ref.current?.showModal() }, [])

  const upd = (pi, mi, k, v) => setPh(s => s.map((x, i) => (i !== pi ? x : { ...x, moves: x.moves.map((m, j) => (j === mi ? { ...m, [k]: v } : m)) })))
  const mod = (pi, fn) => setPh(s => s.map((x, i) => (i === pi ? { ...x, moves: fn(x.moves) } : x)))
  const move = (pi, mi, d) => mod(pi, ms => { const a = [...ms], j = mi + d; if (j < 0 || j >= a.length) return a; [a[mi], a[j]] = [a[j], a[mi]]; return a })
  const toggleJoint = (pi, mi, j) => { const cur = ph[pi].moves[mi].joints; upd(pi, mi, 'joints', cur.includes(j) ? cur.filter(x => x !== j) : [...cur, j]) }

  function save() {
    for (const x of ph) {
      if (!x.moves.length) return setError(`Fase "${x.name}" minimal punya 1 gerakan.`)
      for (const m of x.moves) {
        if (m.name.trim().length < 2) return setError('Semua gerakan harus punya nama.')
        if (!(m.secs >= 5 && m.secs <= 300)) return setError(`Durasi "${m.name}" harus 5-300 detik.`)
        if (x.id === 2 && !(m.rest >= 5 && m.rest <= 120)) return setError(`Istirahat "${m.name}" harus 5-120 detik.`)
      }
    }
    const out = ph.map(x => {
      const moves = x.moves.map(m => ({
        name: m.name.trim(), muscles: m.muscles.trim(), tip: m.tip.trim(), joints: m.joints, ...(m.max ? { max: true } : {}),
        ...(m.altName.trim() && m.altTip.trim() ? { alt: { name: m.altName.trim(), tip: m.altTip.trim() } } : {}),
        secs: x.id === 2 ? `${m.secs}s` : `${m.secs} dtk`, ...(x.id === 2 ? { rest: `${m.rest}s rest` } : {}) }))
      const total = x.id === 2 ? x.total : `${Math.max(1, Math.round(x.moves.reduce((a, m) => a + Number(m.secs), 0) / 60))} menit`
      return { ...x, total, moves }
    })
    onSave(out); ref.current.close()
  }

  return (
    <dialog ref={ref} className="modal wide" onClose={onClose} onClick={e => { if (e.target === ref.current) ref.current.close() }}>
      <div className="row"><h2 className="h3">Gerakan: {program.title}</h2><button type="button" className="icon-btn" aria-label="Tutup" onClick={() => ref.current.close()}><X size={16} /></button></div>
      <p className="small muted">Fase 2 adalah sirkuit yang diulang dan punya waktu istirahat. Pola interval dan jumlah putaran di fase 2 akan disesuaikan otomatis dengan level dan durasi sesi tiap pengguna.</p>
      {ph.map((x, pi) => (
        <section key={x.id} className="me-phase">
          <h3>Fase {x.id}: {x.name}</h3>
          {x.moves.map((m, mi) => (
            <div key={mi} className="me-move">
              <div className="me-row">
                <input aria-label="Nama gerakan" placeholder="Nama gerakan" value={m.name} onChange={e => upd(pi, mi, 'name', e.target.value)} />
                <input aria-label="Durasi (detik)" type="number" value={m.secs} onChange={e => upd(pi, mi, 'secs', +e.target.value)} title="Durasi kerja (detik)" />
                {x.id === 2 && <input aria-label="Istirahat (detik)" type="number" value={m.rest} onChange={e => upd(pi, mi, 'rest', +e.target.value)} title="Istirahat (detik)" />}
                <button type="button" className="icon-btn" aria-label="Naik" onClick={() => move(pi, mi, -1)}><ArrowUp size={14} /></button>
                <button type="button" className="icon-btn" aria-label="Turun" onClick={() => move(pi, mi, 1)}><ArrowDown size={14} /></button>
                <button type="button" className="icon-btn" aria-label="Hapus gerakan" onClick={() => mod(pi, ms => ms.filter((_, j) => j !== mi))}><Trash2 size={14} /></button>
              </div>
              <input aria-label="Otot yang dilatih" placeholder="Otot yang dilatih (contoh: Paha, glutes)" value={m.muscles} onChange={e => upd(pi, mi, 'muscles', e.target.value)} />
              <input aria-label="Tips" placeholder="Tips teknik" value={m.tip} onChange={e => upd(pi, mi, 'tip', e.target.value)} />
              <details><summary className="small">Penyesuaian untuk keluhan (opsional)</summary>
                <p className="small muted">Sendi yang banyak terbebani gerakan ini:</p>
                <div className="chips">{JOINTS.map(([id, t]) => <button key={id} type="button" className={m.joints.includes(id) ? 'on' : ''} aria-pressed={m.joints.includes(id)} onClick={() => toggleJoint(pi, mi, id)}>{t}</button>)}</div>
                <input aria-label="Nama gerakan pengganti" placeholder="Gerakan pengganti yang lebih ringan" value={m.altName} onChange={e => upd(pi, mi, 'altName', e.target.value)} />
                <input aria-label="Tips gerakan pengganti" placeholder="Tips gerakan pengganti" value={m.altTip} onChange={e => upd(pi, mi, 'altTip', e.target.value)} />
              </details>
            </div>
          ))}
          <button type="button" className="btn btn-ghost" onClick={() => mod(pi, ms => [...ms, { ...blank }])}><Plus size={14} /> Tambah gerakan</button>
        </section>
      ))}
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={() => ref.current.close()}>Batal</button><button type="button" className="btn btn-primary" onClick={save}>Simpan gerakan</button></div>
    </dialog>
  )
}
