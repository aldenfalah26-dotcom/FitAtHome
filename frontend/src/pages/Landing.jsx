import { Link } from 'react-router-dom'
import { Zap, ArrowRight, CheckCircle2, Timer, Flame, Repeat, Star, BarChart3, ListChecks, Volume2 } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import Thumb from '../components/Thumb.jsx'

const stats = [
  { icon: Timer, label: 'Timer', value: 'Interval otomatis', note: 'Dengan bunyi beep' },
  { icon: Flame, label: 'Kalori', value: 'Estimasi harian', note: 'Sesuai berat badan', hot: true },
  { icon: Repeat, label: 'Progres', value: 'Streak & riwayat', note: 'Pantau konsistensi' },
]

const features = [
  { icon: ListChecks, title: 'Program terstruktur', text: 'Katalog latihan bodyweight berdasarkan tingkat kesulitan, dari pemula sampai lanjutan.' },
  { icon: Volume2, title: 'Timer interval otomatis', text: 'Hitung mundur interaktif dengan video panduan dan bunyi beep di tiap pergantian gerakan.' },
  { icon: BarChart3, title: 'Progres & kalori', text: 'Lihat estimasi kalori harian dan konsistensi latihan Anda dari minggu ke minggu.' },
]

export default function Landing() {
  return (
    <>
      <Navbar />
      <main>
        <section className="hero container">
          <div className="hero-copy">
            <p className="pill"><Zap size={13} /> Latihan bodyweight di rumah <span>tanpa alat, tanpa langganan gym</span></p>
            <h1>
              Bakar kalori dan bentuk fisik atletik dari rumah
              <span className="accent"> — 100% bebas alat.</span>
            </h1>
            <p className="lead">Latihan HIIT dan kalistenik dengan timer interval otomatis, panduan gerakan, dan pelacak kalori harian. Cukup matras dan ruang 2x2 meter.</p>
            <div className="hero-cta">
              <Link to="/daftar" className="btn btn-primary btn-lg">Mulai latihan gratis <Zap size={16} /></Link>
              <Link to="/katalog" className="btn btn-ghost btn-lg">Jelajahi program <ArrowRight size={16} /></Link>
            </div>
            <ul className="checks">
              <li><CheckCircle2 size={15} /> Bebas alat</li>
              <li><CheckCircle2 size={15} /> Timer presisi</li>
              <li><CheckCircle2 size={15} /> Catatan kalori</li>
            </ul>
            <div className="stats">
              {stats.map(s => (
                <div key={s.label} className={'stat' + (s.hot ? ' hot' : '')}>
                  <span className="stat-label"><s.icon size={13} /> {s.label}</span>
                  <strong>{s.value}</strong>
                  <small>{s.note}</small>
                </div>
              ))}
            </div>
          </div>

          <div className="session-card" aria-label="Contoh tampilan sesi latihan">
            <div className="session-top">
              <span className="live"><i /> Sesi live · Putaran 03/06</span>
              <span className="tag">Tabata</span>
            </div>
            <Thumb className="session-photo" src="/images/hero.jpg" alt="Contoh gerakan squat jump" />
            <div className="session-move"><small>Gerakan aktif</small><strong>Explosive Squat Jumps</strong></div>
            <div className="session-metrics">
              <div><small>Kalori</small><strong>280</strong><small>kkal</small></div>
              <div className="on"><small>Interval</small><strong>00:29</strong><small>Kerja keras</small></div>
              <div><small>Intensitas</small><strong>88%</strong><small>Tinggi</small></div>
            </div>
            <p className="small muted sample-note">Contoh tampilan sesi latihan</p>
          </div>
        </section>

        <section id="fitur" className="section container">
          <h2>Semua yang Anda butuhkan untuk latihan mandiri</h2>
          <div className="feature-grid">
            {features.map(f => (
              <article key={f.title} className="feature">
                <f.icon size={22} />
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="keunggulan" className="section container">
          <h2>Kenapa latihan di rumah dengan FitAtHome</h2>
          <ul className="why">
            <li><strong>Hemat biaya.</strong> Tanpa langganan gym dan tanpa membeli alat.</li>
            <li><strong>Ada panduan.</strong> Setiap program punya urutan gerakan, durasi, dan istirahat yang jelas.</li>
            <li><strong>Konsistensi terlihat.</strong> Streak dan riwayat sesi membantu Anda terus berlatih.</li>
          </ul>
        </section>
      </main>
      <Footer />
    </>
  )
}
