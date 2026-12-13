import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'

const pages = {
  privasi: { title: 'Kebijakan Privasi', body: [
    'FitAtHome menyimpan data yang Anda isi, seperti nama, email, berat, tinggi, dan riwayat latihan, hanya untuk menghitung estimasi kalori, memberi rekomendasi program, dan menampilkan kemajuan Anda.',
    'Data tidak dijual kepada pihak lain. Anda dapat mengubah data di halaman Profil dan menghapus riwayat latihan kapan saja.',
    'Catatan: versi saat ini masih contoh (prototipe). Data disimpan di browser Anda, belum di server.'] },
  syarat: { title: 'Ketentuan Layanan', body: [
    'FitAtHome menyediakan panduan latihan bodyweight untuk kebugaran umum. Program bukan pengganti saran dokter atau tenaga medis.',
    'Hentikan latihan bila merasa pusing, nyeri tajam, atau sesak napas. Konsultasikan dengan dokter terlebih dahulu bila Anda memiliki kondisi kesehatan tertentu.',
    'Angka kalori adalah perkiraan berdasarkan rumus umum dan bukan hasil pengukuran medis.'] },
  bantuan: { title: 'Bantuan & Dukungan', body: [
    'Lupa kata sandi? Fitur pemulihan sandi akan tersedia setelah backend terhubung.',
    'Timer tidak berbunyi? Pastikan volume perangkat menyala, aktifkan Audio di halaman latihan, dan tekan tombol Mulai latihan terlebih dahulu (browser hanya mengizinkan suara setelah Anda berinteraksi).',
    'Pertanyaan lain dapat disampaikan kepada tim pengembang FitAtHome.'] },
}

export default function InfoPage({ kind }) {
  const p = pages[kind]
  return (
    <>
      <Navbar />
      <main className="container info"><h1>{p.title}</h1>{p.body.map((t, i) => <p key={i}>{t}</p>)}</main>
      <Footer />
    </>
  )
}
