// Mengubah struktur fase menjadi urutan langkah timer (kerja / istirahat).
export function buildSteps(phases) {
  const steps = []
  phases.forEach(ph => {
    const rounds = ph.rounds || 1
    for (let r = 0; r < rounds; r++) {
      const round = rounds > 1 ? `Putaran ${r + 1} dari ${rounds}` : ''
      ph.moves.forEach(m => {
        steps.push({ type: 'work', name: m.name, tip: m.tip, adapted: !!m.adapted, seconds: parseInt(m.secs, 10), phaseId: ph.id, phaseName: ph.name, round })
        if (m.rest) steps.push({ type: 'rest', name: 'Istirahat', seconds: parseInt(m.rest, 10), phaseId: ph.id, phaseName: ph.name, round })
      })
    }
  })
  // Hapus istirahat terakhir tiap fase agar langsung lanjut ke fase berikutnya.
  return steps.filter((s, i) => !(s.type === 'rest' && (!steps[i + 1] || steps[i + 1].phaseId !== s.phaseId)))
}
export const fmt = s => { const t = Math.max(0, Math.ceil(s)); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0') }
