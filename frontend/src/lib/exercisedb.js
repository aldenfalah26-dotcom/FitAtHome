import { useEffect, useState } from 'react'
import { variantFor } from './moveAnim.js'

// ExerciseDB lewat RapidAPI. Aktif hanya bila VITE_EXERCISEDB_KEY diisi; jika tidak, aplikasi memakai animasi SVG.
const KEY = import.meta.env.VITE_EXERCISEDB_KEY
const HOST = import.meta.env.VITE_EXERCISEDB_HOST || 'exercisedb.p.rapidapi.com'
const RES = import.meta.env.VITE_EXERCISEDB_RES || '180' // paket gratis biasanya hanya 180
export const exerciseDbEnabled = !!KEY

const HEADERS = { 'x-rapidapi-key': KEY, 'x-rapidapi-host': HOST }

// Kata kunci pencarian (Inggris) per jenis gerakan; dicoba berurutan sampai ada hasil.
const TERMS = {
  jack: ['jack jump', 'jumping jack'], stepjack: ['jack jump'], armcircle: ['arm circles', 'circles'],
  highknees: ['high knee'], march: ['march', 'high knee'], squat: ['bodyweight squat', 'squat'],
  squatjump: ['squat jump', 'jump squat'], burpee: ['burpee'], burpeeLow: ['burpee'],
  climber: ['mountain climber'], climberSlow: ['mountain climber'], plankjack: ['plank jack', 'jumping jack plank', 'plank jacks'],
  plank: ['plank'], child: ["child's pose", 'child pose', 'childs pose'], hamstring: ['seated hamstring', 'hamstring stretch'],
}

// Isi manual bila gerakan tidak bisa dicari lewat nama: jenis gerakan -> id ExerciseDB (lihat README langkah mencari id).
// Plank jacks dan child's pose tidak ada di ExerciseDB, jadi memakai animasi SVG.
const ID_OVERRIDE = { plank: '3239' } // 3239 = kneeling plank tap shoulder (plank dari lutut)

const MEDIA = ['gifUrl', 'gif_url', 'gif', 'imageUrl', 'image_url', 'image']
const mediaOf = x => { for (const k of MEDIA) if (typeof x?.[k] === 'string' && x[k]) return x[k]; return '' }

// Pilih hasil terbaik: utamakan tanpa alat (body weight), lalu nama paling pendek / paling mirip kata kunci.
function pickBest(arr, term) {
  const t = term.toLowerCase()
  const score = x => {
    const name = String(x.name || '').toLowerCase()
    const eq = String(x.equipment || x.equipments || '').toLowerCase()
    let sc = name.length
    if (name === t) sc -= 100
    if (/body ?weight|none/.test(eq)) sc -= 50
    else if (eq) sc += 30
    if (/dumbbell|barbell|kettlebell|band|cable|machine|weighted/.test(name)) sc += 60
    return sc
  }
  return arr.filter(x => x?.id || mediaOf(x)).sort((a, b) => score(a) - score(b))[0] || null
}

async function getJson(path) {
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 7000)
  try {
    const res = await fetch(`https://${HOST}${path}`, { headers: HEADERS, signal: ctl.signal })
    if (!res.ok) throw new Error(res.status)
    return await res.json()
  } finally { clearTimeout(to) }
}

const blobs = new Map() // id -> object URL (gambar diambil dengan header key, jadi tidak bisa lewat <img src> langsung)

async function imageFor(item) {
  const direct = mediaOf(item)
  if (direct) return direct
  if (!item.id) return null
  if (blobs.has(item.id)) return blobs.get(item.id)
  const cacheKey = `https://fitathome.local/edb/${item.id}-${RES}`
  const cache = 'caches' in self ? await caches.open('fitathome-edb') : null
  try {
    let res = cache && await cache.match(cacheKey)
    if (!res) {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 10000)
      try { res = await fetch(`https://${HOST}/image?exerciseId=${encodeURIComponent(item.id)}&resolution=${RES}`, { headers: HEADERS, signal: ctl.signal }) } finally { clearTimeout(to) }
      if (!res.ok || !(res.headers.get('content-type') || '').startsWith('image')) throw new Error(res.status)
      if (cache) await cache.put(cacheKey, res.clone())
    }
    const url = URL.createObjectURL(await res.blob())
    blobs.set(item.id, url)
    return url
  } catch (e) { console.warn('[ExerciseDB] gagal ambil gambar', item.id, e?.message || e); return null }
}

async function search(term) {
  const ck = 'fitathome:edb3:' + term
  const hit = localStorage.getItem(ck)
  if (hit) {
    if (hit.startsWith('none:')) { if (Date.now() - Number(hit.slice(5)) < 7 * 864e5) return null } // sudah dicoba, jangan boros request
    else { try { return JSON.parse(hit) } catch { /* abaikan, cari ulang */ } }
  }
  try {
    const list = await getJson(`/exercises/name/${encodeURIComponent(term)}?limit=20`)
    const arr = Array.isArray(list) ? list : (list?.data || list?.exercises || [])
    const best = pickBest(arr, term)
    const slim = best && { id: best.id, gifUrl: mediaOf(best) }
    localStorage.setItem(ck, slim ? JSON.stringify(slim) : 'none:' + Date.now()) // hasil kosong diingat 7 hari
    if (!slim) console.warn('[ExerciseDB] tidak ada hasil untuk', term)
    return slim
  } catch (e) { console.warn('[ExerciseDB] gagal cari', term, e?.message || e); return null }
}

export async function findGif(name) {
  if (!exerciseDbEnabled) return null
  const v = variantFor(name)
  if (ID_OVERRIDE[v]) { const u = await imageFor({ id: ID_OVERRIDE[v] }); if (u) return u }
  const terms = TERMS[v] || [name]
  for (const t of terms) {
    const item = await search(t)
    const url = item && await imageFor(item)
    if (url) return url
  }
  return null
}

export function useExerciseGif(name) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    let live = true; setUrl(null)
    if (name) findGif(name).then(u => live && setUrl(u))
    return () => { live = false }
  }, [name])
  return url
}