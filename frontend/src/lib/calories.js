// Estimasi kalori memakai rumus MET: kkal = MET x 3,5 x berat (kg) / 200 x durasi (menit).
// Hanya perkiraan, bukan angka medis. Nanti dipindahkan ke backend (REST API).
export function calculateCalories(met, weightKg, minutes) {
  return Math.round(((met * 3.5 * weightKg) / 200) * minutes)
}
export const REFERENCE_WEIGHT = 70 // berat acuan untuk angka di katalog
export const REST_MET = 2 // intensitas saat istirahat aktif (perkiraan)
