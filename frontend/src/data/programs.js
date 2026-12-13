import { calculateCalories, REFERENCE_WEIGHT } from '../lib/calories.js'

// Data contoh. Nilai MET hanya contoh dan perlu ditinjau tim. Nanti diganti data dari API.
const raw = [
  { slug: 'hiit-kardio-pembakar-kalori', title: 'HIIT Kardio Pembakar Kalori', level: 'Menengah', minutes: 22, met: 10.4, count: '21 langkah', focus: ['HIIT & Kardio', 'Bakar Lemak'],
    desc: 'Rangkaian interval kardio dinamis untuk memacu pernapasan, mengaktifkan paru-paru, dan membakar lemak sampai 24 jam setelah latihan.' },
  { slug: 'penguatan-otot-perut-inti', title: 'Penguatan Otot Perut & Inti', level: 'Menengah', minutes: 15, met: 8.7, count: '8 gerakan', focus: ['Kekuatan Inti'],
    desc: 'Protokol stabilisasi punggung bawah dan kontraksi otot perut dalam untuk fondasi postur yang kuat.' },
  { slug: 'tabata-extreme-challenge', title: 'Tabata Extreme Challenge', level: 'Lanjutan', minutes: 25, met: 10.1, count: '16 interval', focus: ['HIIT & Kardio', 'Bakar Lemak'],
    desc: 'Protokol 20 detik kerja maksimal dan 10 detik istirahat selama 8 putaran per siklus tanpa jeda.' },
  { slug: 'morning-flow-core-activation', title: 'Morning Flow & Core Activation', level: 'Pemula', minutes: 12, met: 7.5, count: '6 alur', focus: ['Mobilitas', 'Kekuatan Inti'],
    desc: 'Pemanasan sendi, peregangan panggul dinamis, dan stimulasi saraf sebelum memulai hari.' },
  { slug: 'explosive-lower-body-calisthenics', title: 'Explosive Lower Body Calisthenics', level: 'Menengah', minutes: 22, met: 10.9, count: '10 variasi', focus: ['Bakar Lemak'],
    desc: 'Fokus pada kekuatan paha, glutes, dan betis melalui variasi plyometric tanpa membebani persendian.' },
  { slug: 'total-mobility-posture-correction', title: 'Total Mobility & Posture Correction', level: 'Pemula', minutes: 14, met: 5.5, count: '7 gerakan', focus: ['Mobilitas'],
    desc: 'Meredakan ketegangan bahu, punggung bawah, dan leher akibat berjam-jam duduk di depan layar.' },
]

export const withKcal = p => ({ ...p, kcal: calculateCalories(p.met, REFERENCE_WEIGHT, p.minutes) })
const JOINTS = {
  'hiit-kardio-pembakar-kalori': ['lutut', 'pergelangan', 'bahu'],
  'penguatan-otot-perut-inti': ['punggung'],
  'tabata-extreme-challenge': ['lutut', 'pergelangan', 'bahu'],
  'morning-flow-core-activation': [],
  'explosive-lower-body-calisthenics': ['lutut', 'pergelangan'],
  'total-mobility-posture-correction': [],
}
const baseList = raw.map(p => withKcal({ status: 'publik', joints: JOINTS[p.slug] || [], ...p }))

// Daftar program: dari browser jika admin sudah mengubahnya, jika tidak memakai data bawaan.
// Nanti diganti GET /api/programs.
const KEY = 'fitathome:programs'
export function getPrograms() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s)) return s } catch { /* pakai bawaan */ }
  return baseList
}
export const savePrograms = list => localStorage.setItem(KEY, JSON.stringify(list))
export const resetPrograms = () => localStorage.removeItem(KEY)
export const getProgram = slug => getPrograms().find(p => p.slug === slug)


// Struktur latihan (contoh lengkap untuk program pertama; program lain memakai urutan contoh yang sama).
export const phases = [
  { id: 1, name: 'Pemanasan dinamis', note: 'Aktivasi sendi dan otot', total: '3 menit', tone: 'warm', moves: [
    { name: 'Jumping Jacks', joints: ['lutut', 'pergelangan'], alt: { name: 'Step Jacks (tanpa lompat)', tip: 'Langkahkan satu kaki ke samping bergantian sambil mengayun lengan, tanpa melompat.' }, muscles: 'Betis, bahu, inti', secs: '45 dtk', tip: 'Mendaratlah dengan telapak kaki depan secara lembut untuk meredam stres lutut.' },
    { name: 'Arm Circles & Rotasi Bahu', muscles: 'Rotator cuff, deltoid', secs: '30 dtk', tip: 'Pertahankan bahu rileks dan jangan biarkan leher mengunci tegang.' },
    { name: 'High Knees Sprint', joints: ['lutut'], alt: { name: 'Marching High Knees', tip: 'Angkat lutut bergantian dengan langkah terkontrol, tanpa berlari.' }, muscles: 'Hip flexor, quadriceps', secs: '45 dtk', tip: 'Kunci otot perut, angkat lutut sejajar pinggul dengan ritme konsisten.' } ] },
  { id: 2, name: 'Sirkuit inti interval kerja', note: '40 detik kerja / 20 detik istirahat', total: '16 menit (4 putaran)', tone: 'main', moves: [
    { name: 'Explosive Burpees', joints: ['lutut', 'bahu', 'pergelangan', 'punggung'], alt: { name: 'Burpee Tanpa Lompat', tip: 'Turun ke posisi plank lalu berdiri tanpa melompat, gerakan terkontrol.' }, muscles: 'Seluruh tubuh, dada, glutes', secs: '40s', rest: '20s rest', max: true, tip: 'Hindari pinggang melengkung saat posisi push-up; jaga pinggul sejajar tulang punggung.' },
    { name: 'Rapid Mountain Climbers', joints: ['bahu', 'pergelangan'], alt: { name: 'Slow Mountain Climbers', tip: 'Lakukan perlahan dengan kontrol untuk mengurangi beban pada pergelangan tangan.' }, muscles: 'Inti, bahu, paha depan', secs: '40s', rest: '20s rest', tip: 'Tangan tegak lurus tepat di bawah bahu, tahan pantat agar tidak mencuat ke atas.' },
    { name: 'Power Squat Jumps', joints: ['lutut', 'pergelangan'], alt: { name: 'Bodyweight Squat', tip: 'Turun ke posisi squat dan berdiri tanpa melompat; lutut sejajar jari kaki.' }, muscles: 'Paha belakang, glutes, betis', secs: '40s', rest: '20s rest', tip: 'Dorong pinggul ke belakang sebelum melompat; mendaratlah perlahan menyerap impak.' },
    { name: 'Speed Plank Jacks', joints: ['bahu', 'pergelangan', 'punggung'], alt: { name: 'Plank dari Lutut', tip: 'Tahan plank dengan lutut di matras; jaga punggung tetap lurus.' }, muscles: 'Perut melintang, bahu', secs: '40s', rest: '20s rest', tip: 'Pertahankan punggung tetap datar sejajar lantai; jangan goyangkan pinggul ke samping.' } ] },
  { id: 3, name: 'Pendinginan & peregangan', note: 'Pemulihan setelah latihan', total: '3 menit', tone: 'cool', moves: [
    { name: "Extended Child's Pose", muscles: 'Tulang belakang bawah, lats', secs: '60 dtk', tip: 'Tarik napas dalam 4 hitungan, buang perlahan seraya menurunkan dada ke matras.' },
    { name: 'Seated Hamstring & Calf Stretch', muscles: 'Hamstring, betis', secs: '45 dtk', tip: 'Condongkan tubuh dari sendi panggul, bukan dengan membungkukkan punggung atas.' } ] },
]
export const equipment = [
  { title: 'Ruang 2x2 meter', text: 'Area datar bebas hambatan untuk lompatan dan burpee.' },
  { title: 'Matras yoga (opsional)', text: 'Meredam getaran lutut saat pendaratan dan sirkuit lantai.' },
  { title: 'Botol air minum', text: 'Minum sedikit pada jeda istirahat sirkuit.' },
]

// Gerakan per program: memakai milik program jika admin sudah mengisinya, jika tidak memakai contoh bawaan.
export const getPhases = p => (p && p.phases) || phases
