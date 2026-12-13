// Bunyi beep sederhana dengan Web Audio API (tanpa berkas audio). Harus dimulai dari klik pengguna.
let ctx
export function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  ctx = ctx || new AC()
  if (ctx.state === 'suspended') ctx.resume()
}
export function beep({ freq = 660, ms = 120, volume = 0.8 } = {}) {
  if (!ctx) return
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.frequency.value = freq
  g.gain.value = Math.max(0, Math.min(1, volume)) * 0.25
  o.connect(g).connect(ctx.destination)
  o.start()
  o.stop(ctx.currentTime + ms / 1000)
}
