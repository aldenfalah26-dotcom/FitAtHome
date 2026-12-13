// Riwayat sesi disimpan di browser (sementara). Nanti diganti GET/POST /api/sessions.
const KEY = 'fitathome:history'
const DAY = 86400000
const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const sod = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime() }

export function getHistory() { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
const put = list => { try { localStorage.setItem(KEY, JSON.stringify(list)) } catch { /* abaikan */ } }
export function addSession(entry) { put([{ ...entry, date: new Date().toISOString() }, ...getHistory()]) }
export const clearHistory = () => localStorage.removeItem(KEY)

export function seedSample() {
  const now = Date.now()
  const rows = [[0, 'HIIT Kardio Pembakar Kalori', 'hiit-kardio-pembakar-kalori', 32, 360], [1, 'Tabata Extreme Challenge', 'tabata-extreme-challenge', 25, 310], [2, 'Penguatan Otot Perut & Inti', 'penguatan-otot-perut-inti', 15, 160],
    [3, 'Explosive Lower Body Calisthenics', 'explosive-lower-body-calisthenics', 22, 280], [5, 'HIIT Kardio Pembakar Kalori', 'hiit-kardio-pembakar-kalori', 30, 340], [6, 'Morning Flow & Core Activation', 'morning-flow-core-activation', 12, 110],
    [9, 'Tabata Extreme Challenge', 'tabata-extreme-challenge', 25, 300], [12, 'Total Mobility & Posture Correction', 'total-mobility-posture-correction', 14, 95]]
  put(rows.map(([ago, title, slug, min, kcal], i) => ({ title, slug, kcal, seconds: min * 60, completed: i !== 2, date: new Date(now - ago * DAY - (i % 3) * 3600000).toISOString() })))
}

export function dailyKcal(n) {
  const today = sod(Date.now()), h = getHistory()
  return Array.from({ length: n }, (_, i) => {
    const t = today - (n - 1 - i) * DAY
    const rows = h.filter(s => sod(s.date) === t)
    return { t, label: n <= 7 ? DAYS[new Date(t).getDay()] : String(new Date(t).getDate()), kcal: rows.reduce((a, s) => a + s.kcal, 0) }
  })
}
export function streak() {
  const days = new Set(getHistory().map(s => sod(s.date)))
  let t = sod(Date.now()), n = 0
  if (!days.has(t)) t -= DAY
  while (days.has(t)) { n++; t -= DAY }
  return n
}
// Ringkasan jendela 7 hari: offset 0 = 7 hari terakhir, 1 = 7 hari sebelumnya.
export function weekSummary(offset = 0) {
  const end = sod(Date.now()) - offset * 7 * DAY, start = end - 6 * DAY
  const rows = getHistory().filter(s => { const t = sod(s.date); return t >= start && t <= end })
  return { kcal: rows.reduce((a, s) => a + s.kcal, 0), seconds: rows.reduce((a, s) => a + s.seconds, 0), sessions: rows.length, activeDays: new Set(rows.map(s => sod(s.date))).size }
}
