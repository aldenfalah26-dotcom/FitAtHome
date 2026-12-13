// Jadwal latihan pengguna. Nanti diganti /api/schedules. Belum ada notifikasi pengingat.
const KEY = 'fitathome:schedule'
export function getSchedule() { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
const put = l => localStorage.setItem(KEY, JSON.stringify(l))
export function addSchedule({ slug, title, at }) { put([...getSchedule(), { id: Date.now().toString(36), slug, title, at }]) }
export function removeSchedule(id) { put(getSchedule().filter(s => s.id !== id)) }
// Jadwal yang belum lewat (toleransi 2 jam), terurut dari yang terdekat.
export function upcoming() {
  const limit = Date.now() - 2 * 3600000
  return getSchedule().filter(s => new Date(s.at).getTime() >= limit).sort((a, b) => new Date(a.at) - new Date(b.at))
}
export const fmtAt = iso => new Date(iso).toLocaleString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
