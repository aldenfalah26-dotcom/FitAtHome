import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Zap, Timer, Layers, CheckCircle2, Download, Search, Trophy, Lock, Flame, Target, Calendar } from 'lucide-react'
import AppLayout from '../components/AppLayout.jsx'
import { getUser } from '../lib/auth.js'
import { getProfile, getBaseline } from '../lib/profile.js'
import { upcoming, removeSchedule, fmtAt } from '../lib/schedule.js'
import { getHistory, dailyKcal, streak, weekSummary, seedSample, clearHistory } from '../lib/history.js'

const fmtDur = s => { const m = Math.round(s / 60); return m >= 60 ? `${Math.floor(m / 60)}j ${m % 60}m` : `${m}m` }
const fmtDate = iso => new Date(iso).toLocaleString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export default function Dashboard() {
  const [, bump] = useState(0)
  const [range, setRange] = useState(7)
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const user = getUser()
  const profile = getProfile()
  const base = getBaseline()
  const history = getHistory()
  const w = weekSummary(0), prev = weekSummary(1)
  const st = streak()
  const bars = dailyKcal(range)
  const maxBar = Math.max(...bars.map(b => b.kcal), profile.targetKcalWeek / 7, 1)
  const dailyTarget = profile.targetKcalWeek / 7
  const delta = prev.kcal ? Math.round(((w.kcal - prev.kcal) / prev.kcal) * 100) : null
  const hoursPct = Math.min(100, Math.round((w.seconds / 3600 / profile.targetHoursWeek) * 100))
  const consistency = Math.min(100, Math.round((w.activeDays / profile.targetSessions) * 100))
  const avg = Math.round(bars.reduce((a, b) => a + b.kcal, 0) / bars.length)
  const peak = bars.reduce((a, b) => (b.kcal > a.kcal ? b : a), bars[0])
  const reload = () => bump(n => n + 1)
  const sched = upcoming()

  const rows = history.filter(s => s.title.toLowerCase().includes(q.toLowerCase()))
  const pages = Math.max(1, Math.ceil(rows.length / 5))
  const pageRows = rows.slice((page - 1) * 5, page * 5)

  const badges = [
    { icon: Trophy, name: 'Langkah Pertama', desc: 'Selesaikan sesi latihan pertama.', ok: history.length >= 1 },
    { icon: Flame, name: 'Streak 3 Hari', desc: 'Berlatih 3 hari berturut-turut.', ok: st >= 3 },
    { icon: Zap, name: 'Pembakar 300+', desc: 'Bakar lebih dari 300 kkal dalam 1 sesi.', ok: history.some(s => s.kcal >= 300) },
    { icon: Target, name: 'Target Mingguan', desc: `Selesaikan ${profile.targetSessions} sesi dalam 7 hari.`, ok: w.sessions >= profile.targetSessions },
  ]

  function exportCsv() {
    const lines = ['Tanggal,Program,Durasi (menit),Kalori (kkal),Status', ...history.map(s => `${s.date},"${s.title.replace(/"/g, '""')}",${Math.round(s.seconds / 60)},${s.kcal},${s.completed ? 'Selesai' : 'Dihentikan'}`)]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }))
    a.download = 'laporan-fitathome.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <AppLayout>
      <div className="row dash-head">
        <div>
          <p className="kicker"><Zap size={13} /> Data 7 hari terakhir</p>
          <h1 className="page-h">Performa & statistik</h1>
          <p className="muted">{user?.nama} · Pantau kalori terbakar dan konsistensi latihan Anda di rumah.</p>
        </div>
        <div className="head-actions">
          <div className="panel streak-box"><Flame size={20} /><div><small>Streak aktif</small><b>{st} hari berturut-turut</b></div></div>
          <button className="btn btn-ghost" onClick={exportCsv} disabled={!history.length}><Download size={15} /> Ekspor laporan</button>
        </div>
      </div>

      {!history.length && (
        <div className="panel empty">
          <p>Belum ada riwayat latihan. Selesaikan sesi pertama Anda, atau muat data contoh untuk melihat tampilan dasbor.</p>
          <div className="hero-actions"><Link to="/katalog" className="btn btn-primary">Pilih program</Link><button className="btn btn-ghost" onClick={() => { seedSample(); reload() }}>Muat data contoh</button></div>
        </div>
      )}

      <div className="kpis">
        <div className="panel"><span className="kicker"><Flame size={13} /> Total kalori terbakar</span><p className="big">{w.kcal.toLocaleString('id-ID')}<small> kkal</small></p>
          <p className="muted small">{delta === null ? 'Belum ada pembanding minggu lalu' : `${delta >= 0 ? '+' : ''}${delta}% vs 7 hari sebelumnya`}</p></div>
        <div className="panel"><span className="kicker"><Timer size={13} /> Total durasi latihan</span><p className="big">{fmtDur(w.seconds)}</p>
          <div className="bar"><i style={{ width: `${hoursPct}%` }} /></div><p className="muted small">Target {profile.targetHoursWeek} jam · {hoursPct}% tercapai</p></div>
        <div className="panel"><span className="kicker"><Layers size={13} /> Sesi diselesaikan</span><p className="big">{w.sessions}<small> sesi</small></p>
          <div className="dots">{Array.from({ length: Math.max(profile.targetSessions, w.sessions) }, (_, i) => <i key={i} className={i < w.sessions ? 'on' : ''} />)}</div></div>
        <div className="panel"><span className="kicker"><CheckCircle2 size={13} /> Skor konsistensi</span><p className="big accent">{consistency}%</p>
          <p className="muted small">{w.activeDays} hari aktif dari target {profile.targetSessions} hari</p></div>
      </div>

      <div className="dash-grid">
        <section className="panel">
          <div className="row"><div><h2 className="h3">Statistik pembakaran kalori</h2><p className="muted small">Kalori harian dibanding target harian ({Math.round(dailyTarget)} kkal)</p></div>
            <div className="seg">{[7, 30].map(n => <button key={n} className={range === n ? 'on' : ''} onClick={() => setRange(n)}>{n} hari</button>)}</div></div>
          <div className="chart" role="img" aria-label={`Grafik kalori ${range} hari terakhir`}>
            <div className="target-line" style={{ bottom: `${(dailyTarget / maxBar) * 100}%` }}><span>Target {Math.round(dailyTarget)} kkal</span></div>
            {bars.map((b, i) => (
              <div key={i} className="col" title={`${b.kcal} kkal`}>
                <div className={'colbar' + (b === peak && b.kcal ? ' peak' : '')} style={{ height: `${(b.kcal / maxBar) * 100}%` }} />
                <small>{b.label}</small>
              </div>))}
          </div>
          <p className="small muted chart-foot">Rata-rata harian: <b>{avg} kkal</b>{peak.kcal ? <> · Puncak: <b className="accent">{peak.kcal} kkal</b></> : null}</p>
        </section>

        <aside className="stack">
          <section className="panel">
            <h2 className="h3">Jadwal latihan</h2>
            {sched.length ? <ul className="sched">{sched.map(x => (
              <li key={x.id}><div><b>{x.title}</b><small>{fmtAt(x.at)}</small></div>
                <Link to={`/program/${x.slug}/kalibrasi`} className="btn btn-ghost">Mulai</Link>
                <button className="icon-btn" aria-label="Hapus jadwal" onClick={() => { removeSchedule(x.id); reload() }}>×</button></li>))}</ul>
              : <p className="muted small">Belum ada jadwal. Pilih program lalu klik Jadwalkan di halaman detailnya.</p>}
          </section>
          <section className="panel">
            <div className="row"><h2 className="h3">Target berat badan</h2><Link to="/profil" className="small accent">Atur</Link></div>
            {profile.targetWeight && base ? (() => {
              const start = Number(profile.startWeight) || base.kg, tgt = Number(profile.targetWeight)
              const total = Math.abs(start - tgt) || 1
              const done = Math.min(100, Math.max(0, Math.round((Math.abs(start - base.kg) / total) * 100)))
              return <><p className="big">{base.kg}<small> / {tgt} kg</small></p><div className="bar"><i style={{ width: `${done}%` }} /></div><p className="muted small">Mulai {start} kg · {done}% menuju target</p></>
            })() : <p className="muted small">Isi berat badan saat kalibrasi dan atur target berat di Profil untuk melihat kemajuan.</p>}
          </section>
          <section className="panel">
            <div className="row"><h2 className="h3">Lencana</h2><span className="badge">{badges.filter(b => b.ok).length} / {badges.length}</span></div>
            <ul className="badges">{badges.map(b => <li key={b.name} className={b.ok ? 'ok' : ''}><span>{b.ok ? <b.icon size={18} /> : <Lock size={18} />}</span><div><b>{b.name}</b><small>{b.desc}</small></div></li>)}</ul>
          </section>
        </aside>
      </div>

      <section className="panel">
        <div className="row hist-head"><div><h2 className="h3">Riwayat latihan terbaru</h2><p className="muted small">Catatan sesi yang sudah Anda jalankan.</p></div>
          <label className="search sm"><Search size={15} /><input value={q} onChange={e => { setQ(e.target.value); setPage(1) }} placeholder="Cari program..." aria-label="Cari riwayat" /></label></div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Waktu</th><th>Program</th><th>Durasi</th><th>Kalori</th><th>Status</th></tr></thead>
            <tbody>
              {pageRows.map((s, i) => (
                <tr key={i}><td>{fmtDate(s.date)}</td><td><b>{s.title}</b></td><td>{Math.round(s.seconds / 60)} menit</td><td className="accent"><b>{s.kcal} kkal</b></td>
                  <td><span className={'status ' + (s.completed ? 'ok' : 'stop')}>{s.completed ? 'Selesai' : 'Dihentikan'}</span></td></tr>))}
              {!pageRows.length && <tr><td colSpan="5" className="muted">Tidak ada data.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="row pager"><span className="muted small">Menampilkan {pageRows.length} dari {rows.length} sesi</span>
          <div className="chips"><button disabled={page === 1} onClick={() => setPage(p => p - 1)}>Sebelumnya</button><button className="on">{page}/{pages}</button><button disabled={page === pages} onClick={() => setPage(p => p + 1)}>Berikutnya</button></div></div>
        {history.length > 0 && <button className="link-btn" onClick={() => { clearHistory(); reload() }}>Hapus semua riwayat</button>}
      </section>

      <section className="panel cta-bar">
        <Calendar size={22} className="accent" />
        <div><b>Siap menjaga momentum streak hari ke-{st + 1}?</b><p className="muted small">{sched[0] ? `Jadwal berikutnya: ${sched[0].title}, ${fmtAt(sched[0].at)}.` : 'Pilih program berikutnya dan lanjutkan konsistensi Anda.'}</p></div>
        <Link to="/katalog" className="btn btn-primary">Mulai latihan sekarang</Link>
      </section>
    </AppLayout>
  )
}
