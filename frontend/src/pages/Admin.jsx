import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Eye, Pencil, Copy, Trash2, X, ListChecks } from 'lucide-react'
import AppLayout from '../components/AppLayout.jsx'
import Thumb from '../components/Thumb.jsx'
import MovesEditor from '../components/MovesEditor.jsx'
import { getPrograms, savePrograms, resetPrograms, withKcal } from '../data/programs.js'
import { slugify } from '../lib/slug.js'

const LEVELS = ['Pemula', 'Menengah', 'Lanjutan']
const JOINTS = [['lutut', 'Lutut'], ['punggung', 'Punggung bawah'], ['bahu', 'Bahu'], ['pergelangan', 'Pergelangan']]
const FOCUS = ['HIIT & Kardio', 'Kekuatan Inti', 'Bakar Lemak', 'Mobilitas']
const empty = { title: '', slug: '', level: 'Pemula', minutes: 20, met: 8, moves: 8, focus: ['HIIT & Kardio'], desc: '', status: 'draf', videoUrl: '', imageUrl: '', joints: [] }

export default function Admin() {
  const [list, setList] = useState(getPrograms)
  const [q, setQ] = useState('')
  const [fStatus, setFStatus] = useState('Semua')
  const [fLevel, setFLevel] = useState('Semua')
  const [page, setPage] = useState(1)
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null) // slug lama saat ubah
  const [errors, setErrors] = useState({})
  const [delSlug, setDelSlug] = useState(null)
  const dlg = useRef(null)
  const [movesFor, setMovesFor] = useState(null)

  const commit = next => { setList(next); savePrograms(next) }
  const rows = useMemo(() => list.filter(p =>
    (fStatus === 'Semua' || p.status === fStatus.toLowerCase()) && (fLevel === 'Semua' || p.level === fLevel) &&
    (p.title + ' ' + p.slug).toLowerCase().includes(q.toLowerCase())), [list, q, fStatus, fLevel])
  const pages = Math.max(1, Math.ceil(rows.length / 5))
  const shown = rows.slice((page - 1) * 5, page * 5)
  const pub = list.filter(p => p.status === 'publik').length
  const avgKcal = list.length ? Math.round(list.reduce((a, p) => a + p.kcal, 0) / list.length) : 0

  function openForm(p) {
    setEditing(p ? p.slug : null)
    setForm(p ? { ...empty, ...p, moves: parseInt(p.count, 10) || 8 } : empty)
    setErrors({}); dlg.current.showModal()
  }
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value, ...(k === 'title' && !editing ? { slug: slugify(e.target.value) } : {}) }))
  const toggleJoint = j => setForm(s => ({ ...s, joints: s.joints.includes(j) ? s.joints.filter(x => x !== j) : [...s.joints, j] }))
  const toggleFocus = f => setForm(s => ({ ...s, focus: s.focus.includes(f) ? s.focus.filter(x => x !== f) : [...s.focus, f] }))

  function submit(e) {
    e.preventDefault()
    const er = {}
    if (form.title.trim().length < 3) er.title = 'Judul minimal 3 karakter.'
    if (!/^[a-z0-9-]+$/.test(form.slug)) er.slug = 'Slug hanya huruf kecil, angka, dan tanda hubung.'
    else if (list.some(p => p.slug === form.slug && p.slug !== editing)) er.slug = 'Slug sudah dipakai program lain.'
    if (!(form.minutes >= 5 && form.minutes <= 120)) er.minutes = 'Durasi 5-120 menit.'
    if (!(form.met >= 2 && form.met <= 15)) er.met = 'MET 2-15.'
    if (!form.focus.length) er.focus = 'Pilih minimal satu fokus.'
    if (form.desc.trim().length < 10) er.desc = 'Deskripsi minimal 10 karakter.'
    setErrors(er)
    if (Object.keys(er).length) return
    const item = withKcal({ title: form.title.trim(), slug: form.slug, level: form.level, minutes: +form.minutes, met: +form.met, count: `${form.moves} gerakan`, focus: form.focus, desc: form.desc.trim(), status: form.status, videoUrl: form.videoUrl.trim(), imageUrl: form.imageUrl.trim(), joints: form.joints, ...(editing ? { phases: list.find(x => x.slug === editing)?.phases } : {}) })
    commit(editing ? list.map(p => (p.slug === editing ? item : p)) : [item, ...list])
    dlg.current.close()
  }
  const duplicate = p => commit([{ ...p, title: p.title + ' (salinan)', slug: p.slug + '-salinan-' + Date.now().toString(36).slice(-3), status: 'draf' }, ...list])
  const remove = slug => { commit(list.filter(p => p.slug !== slug)); setDelSlug(null) }

  return (
    <AppLayout>
      <div className="row dash-head">
        <div><p className="kicker">Admin</p><h1 className="page-h">Portal pengelola FitAtHome</h1><p className="muted">Kelola katalog program dan materi latihan.</p></div>
        <button className="btn btn-primary btn-lg" onClick={() => openForm(null)}><Plus size={16} /> Tambah program baru</button>
      </div>

      <div className="kpis three">
        <div className="panel"><span className="kicker">Total program</span><p className="big">{list.length}</p></div>
        <div className="panel"><span className="kicker">Publik / draf</span><p className="big">{pub}<small> / {list.length - pub}</small></p></div>
        <div className="panel"><span className="kicker">Rata-rata estimasi kalori</span><p className="big">{avgKcal}<small> kkal</small></p></div>
      </div>

      <section className="panel">
        <div className="row admin-filters">
          <label className="search sm grow"><Search size={15} /><input value={q} onChange={e => { setQ(e.target.value); setPage(1) }} placeholder="Cari nama program atau slug..." aria-label="Cari program" /></label>
          <select value={fStatus} onChange={e => { setFStatus(e.target.value); setPage(1) }} aria-label="Filter status">{['Semua', 'Publik', 'Draf'].map(o => <option key={o}>{o}</option>)}</select>
          <select value={fLevel} onChange={e => { setFLevel(e.target.value); setPage(1) }} aria-label="Filter level">{['Semua', ...LEVELS].map(o => <option key={o}>{o}</option>)}</select>
        </div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Program</th><th>Level</th><th>Durasi</th><th>Estimasi</th><th>Gerakan</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {shown.map((p, i) => (
                <tr key={p.slug}>
                  <td><div className="prog-cell"><Thumb className="mini-thumb" index={i} src={p.imageUrl || `/images/programs/${p.slug}.jpg`} alt="" /><div><b>{p.title}</b><small>/programs/{p.slug}</small></div></div></td>
                  <td>{p.level}</td><td>{p.minutes} mnt</td><td className="accent">~{p.kcal} kkal</td><td>{p.count}</td>
                  <td><span className={'status ' + (p.status === 'publik' ? 'ok' : 'stop')}>{p.status === 'publik' ? 'Publik' : 'Draf'}</span></td>
                  <td>
                    {delSlug === p.slug
                      ? <span className="confirm">Hapus? <button className="btn btn-ghost danger" onClick={() => remove(p.slug)}>Ya</button><button className="btn btn-ghost" onClick={() => setDelSlug(null)}>Batal</button></span>
                      : <div className="acts">
                          <Link to={`/program/${p.slug}`} className="icon-btn" aria-label={`Lihat ${p.title}`}><Eye size={15} /></Link>
                          <button className="icon-btn" aria-label={`Ubah ${p.title}`} onClick={() => openForm(p)}><Pencil size={15} /></button>
                          <button className="icon-btn" aria-label={`Atur gerakan ${p.title}`} title="Atur gerakan" onClick={() => setMovesFor(p.slug)}><ListChecks size={15} /></button>
                          <button className="icon-btn" aria-label={`Duplikat ${p.title}`} onClick={() => duplicate(p)}><Copy size={15} /></button>
                          <button className="icon-btn" aria-label={`Hapus ${p.title}`} onClick={() => setDelSlug(p.slug)}><Trash2 size={15} /></button>
                        </div>}
                  </td>
                </tr>))}
              {!shown.length && <tr><td colSpan="7" className="muted">Tidak ada program yang cocok.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="row pager"><span className="muted small">Menampilkan {shown.length} dari {rows.length} program</span>
          <div className="chips"><button disabled={page === 1} onClick={() => setPage(p => p - 1)}>Sebelumnya</button><button className="on">{page}/{pages}</button><button disabled={page === pages} onClick={() => setPage(p => p + 1)}>Berikutnya</button></div></div>
        <button className="link-btn" onClick={() => { resetPrograms(); setList(getPrograms()) }}>Kembalikan ke data awal</button>
      </section>

      {movesFor && (() => { const prog = list.find(x => x.slug === movesFor); return prog ? <MovesEditor program={prog} onClose={() => setMovesFor(null)}
        onSave={phs => commit(list.map(x => (x.slug === movesFor ? { ...x, phases: phs, count: `${phs.reduce((n, f) => n + f.moves.length, 0)} gerakan` } : x)))} /> : null })()}
      <dialog ref={dlg} className="modal" onClick={e => { if (e.target === dlg.current) dlg.current.close() }}>
        <form onSubmit={submit} noValidate>
          <div className="row"><h2 className="h3">{editing ? 'Ubah program' : 'Tambah program baru'}</h2><button type="button" className="icon-btn" aria-label="Tutup" onClick={() => dlg.current.close()}><X size={16} /></button></div>
          <label className="mf">Judul<input value={form.title} onChange={set('title')} />{errors.title && <em>{errors.title}</em>}</label>
          <label className="mf">Slug (alamat)<input value={form.slug} onChange={set('slug')} />{errors.slug && <em>{errors.slug}</em>}</label>
          <div className="mf-row">
            <label className="mf">Level<select value={form.level} onChange={set('level')}>{LEVELS.map(l => <option key={l}>{l}</option>)}</select></label>
            <label className="mf">Durasi (menit)<input type="number" value={form.minutes} onChange={set('minutes')} />{errors.minutes && <em>{errors.minutes}</em>}</label>
            <label className="mf">Jumlah gerakan<input type="number" min="1" value={form.moves} onChange={set('moves')} /></label>
            <label className="mf">MET<input type="number" step="0.1" value={form.met} onChange={set('met')} />{errors.met && <em>{errors.met}</em>}</label>
          </div>
          <p className="small muted">MET adalah intensitas latihan untuk estimasi kalori (sekitar 3-5 ringan, 6-8 sedang, 9+ tinggi).</p>
          <fieldset className="mf"><legend>Fokus</legend><div className="chips">{FOCUS.map(f => <button key={f} type="button" className={form.focus.includes(f) ? 'on' : ''} aria-pressed={form.focus.includes(f)} onClick={() => toggleFocus(f)}>{f}</button>)}</div>{errors.focus && <em>{errors.focus}</em>}</fieldset>
          <fieldset className="mf"><legend>Sendi yang banyak terbebani (untuk penyesuaian bagi pengguna dengan keluhan)</legend><div className="chips">{JOINTS.map(([id, t]) => <button key={id} type="button" className={form.joints.includes(id) ? 'on' : ''} aria-pressed={form.joints.includes(id)} onClick={() => toggleJoint(id)}>{t}</button>)}</div></fieldset>
          <label className="mf">Deskripsi<textarea rows="3" value={form.desc} onChange={set('desc')} />{errors.desc && <em>{errors.desc}</em>}</label>
          <label className="mf">URL video panduan (opsional)<input value={form.videoUrl} onChange={set('videoUrl')} placeholder="/videos/nama.mp4 atau https://..." /></label>
          <label className="mf">URL foto program (opsional)<input value={form.imageUrl} onChange={set('imageUrl')} placeholder="/images/nama.jpg atau https://..." /></label>
          <label className="mf">Status<select value={form.status} onChange={set('status')}><option value="draf">Draf</option><option value="publik">Publik</option></select></label>
          <div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={() => dlg.current.close()}>Batal</button><button className="btn btn-primary" type="submit">Simpan program</button></div>
        </form>
      </dialog>
    </AppLayout>
  )
}
