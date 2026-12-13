// Profil kebugaran pengguna. Satu-satunya sumber data tubuh dan preferensi latihan.
// Katalog, estimasi kalori, dan isi latihan dihitung dari data ini setiap halaman dibuka,
// jadi perubahan di Profil langsung berlaku. Nanti diganti GET/PUT /api/me.
const KEY = 'fitathome:profile'
export const DEFAULT_PROFILE = {
  onboarded: false, age: '', gender: '', weightKg: '', heightCm: '',
  experience: 'pemula', injuries: ['bebas'], sessionMinutes: 20, targetSessions: 4,
  targetWeight: '', startWeight: '', targetKcalWeek: 2800, targetHoursWeek: 5,
}
export function getProfile() {
  try { return { ...DEFAULT_PROFILE, ...(JSON.parse(localStorage.getItem(KEY)) || {}) } } catch { return { ...DEFAULT_PROFILE } }
}
export const saveProfile = p => localStorage.setItem(KEY, JSON.stringify(p))
export function getBaseline() {
  const p = getProfile()
  return p.weightKg ? { kg: Number(p.weightKg), height: Number(p.heightCm) } : null
}
export const JOINT_LABEL = { lutut: 'lutut', punggung: 'punggung bawah', bahu: 'bahu', pergelangan: 'pergelangan' }
