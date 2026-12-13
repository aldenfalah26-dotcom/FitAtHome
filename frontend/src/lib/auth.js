// Autentikasi contoh (mock) berbasis localStorage. Ganti dengan JWT dari backend nanti.
const KEY = 'fitathome:user'
export const ADMIN_DEMO = { email: 'admin@fitathome.id', sandi: 'admin123' }
export function getUser() {
  try { const u = JSON.parse(localStorage.getItem(KEY)); return u ? { role: 'member', ...u } : null } catch { return null }
}
export const setUser = u => localStorage.setItem(KEY, JSON.stringify(u))
export const logout = () => localStorage.removeItem(KEY)
