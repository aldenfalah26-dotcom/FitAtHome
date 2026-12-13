// Sesi login: token JWT dari backend + data ringkas pengguna.
const KEY = 'fitathome:user'
const TOKEN = 'fitathome:token'
const OWNER = 'fitathome:owner'
const DATA = ['profile', 'history', 'saved', 'schedule', 'session'].map(k => 'fitathome:' + k)

export const getToken = () => localStorage.getItem(TOKEN)
export function getUser() {
  try { return getToken() ? JSON.parse(localStorage.getItem(KEY)) : null } catch { return null }
}
export const setUser = u => localStorage.setItem(KEY, JSON.stringify(u))
export function setSession({ token, user }) {
  // Data latihan tersimpan per browser: bersihkan bila yang masuk akun lain.
  if (localStorage.getItem(OWNER) !== user.email) DATA.forEach(k => localStorage.removeItem(k))
  localStorage.setItem(OWNER, user.email)
  localStorage.setItem(TOKEN, token)
  setUser(user)
}
export function logout() {
  localStorage.removeItem(TOKEN)
  localStorage.removeItem(KEY)
}
