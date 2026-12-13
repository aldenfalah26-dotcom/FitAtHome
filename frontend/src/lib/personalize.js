// Penyesuaian latihan dengan data profil. Aturan sederhana (rule-based), bukan AI.
// Aturan ini usulan dan sebaiknya ditinjau pelatih/ahli sebelum dipakai sungguhan.
import { getPhases } from '../data/programs.js'
import { buildSteps } from './steps.js'
import { calculateCalories, REST_MET } from './calories.js'
import { JOINT_LABEL } from './profile.js'

const RANK = { Pemula: 0, Menengah: 1, Lanjutan: 2 }
const EXP = { pemula: 0, menengah: 1, lanjutan: 2 }
// Pola interval sirkuit inti menurut pengalaman (kerja/istirahat dalam detik).
const TIMING = { pemula: { work: 30, rest: 30 }, menengah: { work: 40, rest: 20 }, lanjutan: { work: 45, rest: 15 } }
const GOAL_FOCUS = { 'bakar-lemak': ['Bakar Lemak', 'HIIT & Kardio'], 'bentuk-otot': ['Kekuatan Inti'], mobilitas: ['Mobilitas'] }
const BASE = { experience: 'menengah', injuries: ['bebas'], sessionMinutes: 20 }

const activeInjuries = p => (p.injuries || []).filter(i => i !== 'bebas')
// Jumlah putaran sirkuit dari durasi sesi pilihan (pemanasan + pendinginan sekitar 3,75 menit, 1 putaran sekitar 4 menit).
export const roundsFor = minutes => Math.max(1, Math.min(6, Math.round(((Number(minutes) || 20) * 60 - 225) / 240)))

// Fase yang sudah disesuaikan: pola interval, jumlah putaran, dan penggantian gerakan untuk keluhan.
export function adaptPhases(profile, program) {
  const t = TIMING[profile.experience] || TIMING.menengah
  const rounds = roundsFor(profile.sessionMinutes)
  const inj = activeInjuries(profile)
  return getPhases(program).map(ph => {
    const moves = ph.moves.map(m => {
      let mv = { ...m }
      if (m.rest) { mv.secs = `${t.work}s`; mv.rest = `${t.rest}s rest` }
      if (m.alt && m.joints?.some(j => inj.includes(j))) mv = { ...mv, name: m.alt.name, tip: m.alt.tip, adapted: true, origName: m.name }
      return mv
    })
    if (ph.id !== 2) return { ...ph, moves }
    const sec = rounds * moves.reduce((a, m) => a + parseInt(m.secs, 10) + parseInt(m.rest, 10), 0)
    return { ...ph, moves, rounds, note: `${t.work} detik kerja / ${t.rest} detik istirahat`, total: `${Math.round(sec / 60)} menit (${rounds} putaran)` }
  })
}

const sum = s => s.reduce((a, x) => a + x.seconds, 0)
const weight = (s, ratio) => s.reduce((a, x) => a + x.seconds * (x.type === 'work' ? 1 : ratio), 0)

// Durasi dan kalori program untuk pengguna ini (skala dari angka program terhadap pola acuan).
export function estimate(p, profile) {
  const steps = buildSteps(adaptPhases(profile, p))
  const base = buildSteps(adaptPhases(BASE, p))
  const ratio = REST_MET / p.met
  const kg = Number(profile.weightKg) || 70
  return {
    minutes: Math.max(1, Math.round((p.minutes * sum(steps)) / sum(base))),
    kcal: Math.round((calculateCalories(p.met, kg, p.minutes) * weight(steps, ratio)) / weight(base, ratio)),
  }
}

// Urutkan dan beri label program sesuai profil dan target latihan.
export function personalize(programs, profile, goals = []) {
  const exp = EXP[profile.experience] ?? 0
  const inj = activeInjuries(profile)
  return programs.map((p, i) => {
    const est = estimate(p, profile)
    const diff = (RANK[p.level] ?? 0) - exp
    const goalMatch = goals.some(g => GOAL_FOCUS[g]?.some(f => p.focus.includes(f)))
    const hit = (p.joints || []).filter(j => inj.includes(j))
    const score = (goalMatch ? 3 : 0) + (diff === 0 ? 2 : diff < 0 ? 1 : -3 * diff) - Math.abs(est.minutes - (Number(profile.sessionMinutes) || 20)) / 10 - 4 * hit.length
    let fit = null
    if (hit.length) fit = { tone: 'warn', text: `Disesuaikan untuk keluhan ${hit.map(j => JOINT_LABEL[j]).join(', ')}` }
    else if (diff > 0) fit = { tone: 'high', text: 'Di atas level Anda' }
    else if (goalMatch) fit = { tone: 'good', text: 'Cocok untuk Anda' }
    return { ...p, est, fit, score, _i: i }
  }).sort((a, b) => b.score - a.score || a._i - b._i)
}

// Ringkasan penyesuaian aktif, ditampilkan di Detail Program dan Profil.
export function describeAdaptations(profile, program) {
  const t = TIMING[profile.experience] || TIMING.menengah
  const rounds = roundsFor(profile.sessionMinutes)
  const lines = [`Level ${profile.experience}: interval ${t.work} detik kerja dan ${t.rest} detik istirahat.`, `Durasi sesi ${profile.sessionMinutes} menit: sirkuit inti ${rounds} putaran.`]
  const swapped = adaptPhases(profile, program).flatMap(ph => ph.moves).filter(m => m.adapted)
  if (activeInjuries(profile).length) swapped.forEach(m => lines.push(`${m.origName} diganti ${m.name}.`))
  else lines.push('Tidak ada keluhan: semua gerakan memakai versi standar.')
  return lines
}
