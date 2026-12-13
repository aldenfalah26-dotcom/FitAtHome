// Program yang disimpan pengguna. Nanti diganti /api/saved-programs.
const KEY = 'fitathome:saved'
export function getSaved() { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
export function toggleSaved(slug) {
  const cur = getSaved(), next = cur.includes(slug) ? cur.filter(x => x !== slug) : [...cur, slug]
  localStorage.setItem(KEY, JSON.stringify(next))
  return next
}
