// Data animasi figur garis (SVG) per gerakan. Koordinat dalam kanvas 200x200, lantai di y=178.
// Urutan titik: kepala, leher, pinggul, siku kiri, tangan kiri, siku kanan, tangan kanan,
// lutut kiri, kaki kiri, lutut kanan, kaki kanan.
const P = (...pts) => pts.flat()
const shift = (p, dx = 0, dy = 0) => p.map((v, i) => v + (i % 2 ? dy : dx))

const STAND = P([100, 40], [100, 56], [100, 100], [88, 80], [86, 104], [112, 80], [114, 104], [92, 140], [88, 178], [108, 140], [112, 178])
const JACK_UP = P([100, 40], [100, 56], [100, 100], [74, 66], [60, 38], [126, 66], [140, 38], [84, 140], [70, 178], [116, 140], [130, 178])
const ARMS_UP = P([100, 40], [100, 56], [100, 100], [78, 64], [66, 36], [122, 64], [134, 36], [92, 140], [88, 178], [108, 140], [112, 178])
const SQUAT = P([112, 64], [108, 80], [94, 130], [120, 90], [138, 92], [124, 92], [142, 94], [128, 138], [100, 178], [132, 138], [110, 178])
const CROUCH = P([114, 98], [106, 110], [80, 128], [116, 146], [122, 178], [120, 146], [128, 178], [104, 142], [84, 178], [108, 142], [90, 178])
const PLANK = P([142, 122], [128, 128], [84, 150], [130, 154], [130, 178], [134, 154], [134, 178], [60, 164], [36, 176], [62, 164], [38, 176])
const KPLANK = P([142, 132], [126, 136], [86, 152], [126, 158], [126, 178], [130, 158], [130, 178], [66, 176], [34, 158], [68, 176], [36, 160])
const CLIMB_L = P([142, 122], [128, 128], [84, 150], [130, 154], [130, 178], [134, 154], [134, 178], [122, 142], [106, 168], [62, 164], [38, 176])
const CLIMB_R = P([142, 122], [128, 128], [84, 150], [130, 154], [130, 178], [134, 154], [134, 178], [60, 164], [36, 176], [124, 142], [108, 168])
const PJ_OUT = P([142, 120], [128, 126], [84, 148], [130, 152], [130, 176], [134, 152], [134, 176], [56, 160], [26, 178], [64, 164], [48, 178])
const KNEE_L = P([100, 40], [100, 56], [100, 100], [90, 82], [100, 70], [110, 82], [100, 70], [88, 112], [90, 140], [105, 140], [106, 178])
const KNEE_R = P([100, 40], [100, 56], [100, 100], [90, 82], [100, 70], [110, 82], [100, 70], [95, 140], [94, 178], [112, 112], [110, 140])
const MARCH_L = P([100, 40], [100, 56], [100, 100], [88, 82], [84, 100], [112, 82], [116, 96], [90, 124], [92, 148], [105, 140], [106, 178])
const MARCH_R = P([100, 40], [100, 56], [100, 100], [88, 82], [84, 100], [112, 82], [116, 96], [95, 140], [94, 178], [110, 124], [108, 148])
const ARM_T = P([100, 40], [100, 56], [100, 100], [76, 56], [52, 56], [124, 56], [148, 56], [92, 140], [88, 178], [108, 140], [112, 178])
const ARM_UP = P([100, 40], [100, 56], [100, 100], [88, 32], [84, 8], [112, 32], [116, 8], [92, 140], [88, 178], [108, 140], [112, 178])
const ARM_DN = P([100, 40], [100, 56], [100, 100], [84, 80], [80, 104], [116, 80], [120, 104], [92, 140], [88, 178], [108, 140], [112, 178])
const ARM_BK = P([100, 40], [100, 56], [100, 100], [88, 82], [74, 92], [112, 82], [126, 92], [92, 140], [88, 178], [108, 140], [112, 178])
const CHILD_A = P([136, 164], [122, 160], [58, 156], [150, 170], [176, 178], [154, 172], [180, 178], [82, 178], [60, 178], [86, 178], [64, 178])
const CHILD_B = P([136, 168], [122, 164], [58, 162], [150, 172], [176, 178], [154, 174], [180, 178], [82, 178], [60, 178], [86, 178], [64, 178])
const SIT_UP = P([86, 80], [84, 94], [76, 170], [100, 130], [116, 112], [100, 132], [118, 118], [112, 172], [150, 176], [98, 140], [92, 176])
const SIT_FOLD = P([128, 144], [116, 140], [76, 170], [130, 156], [148, 172], [132, 158], [152, 174], [112, 172], [150, 176], [98, 140], [92, 176])

const STEP_L = JACK_UP.map((v, i) => (i >= 18 ? STAND[i] : v))
const STEP_R = JACK_UP.map((v, i) => (i >= 14 && i < 18 ? STAND[i] : v))

export const ANIMS = {
  jack:      { frames: [STAND, JACK_UP], period: 1.0 },
  stepjack:  { frames: [STAND, STEP_L, STAND, STEP_R], period: 1.6 },
  armcircle: { frames: [ARM_T, ARM_UP, ARM_T, ARM_DN, ARM_T, ARM_BK], period: 3.0 },
  highknees: { frames: [KNEE_L, STAND, KNEE_R, STAND], period: 0.6 },
  march:     { frames: [MARCH_L, STAND, MARCH_R, STAND], period: 1.8 },
  squat:     { frames: [STAND, SQUAT], period: 2.6, ease: true },
  squatjump: { frames: [SQUAT, shift(ARMS_UP, 0, -26), SQUAT], period: 1.3, ease: true },
  burpee:    { frames: [STAND, CROUCH, PLANK, CROUCH, shift(ARMS_UP, 0, -22)], period: 3.0, ease: true },
  burpeeLow: { frames: [STAND, CROUCH, PLANK, CROUCH, STAND], period: 4.0, ease: true },
  climber:   { frames: [CLIMB_L, CLIMB_R], view: '8 98 184 92', period: 0.7 },
  climberSlow: { frames: [CLIMB_L, CLIMB_R], view: '8 98 184 92', period: 1.8, ease: true },
  plankjack: { frames: [PLANK, PJ_OUT], view: '8 98 184 92', period: 0.8 },
  plank:     { frames: [KPLANK, shift(KPLANK, 0, -2)], view: '8 98 184 92', period: 3.0, ease: true },
  child:     { frames: [CHILD_A, CHILD_B], view: '8 98 184 92', period: 4.0, ease: true },
  hamstring: { frames: [SIT_UP, SIT_FOLD], period: 5.0, ease: true },
  generic:   { frames: [STAND, ARMS_UP], period: 1.6, ease: true },
}

// Menentukan animasi dari nama gerakan (tahan terhadap gerakan baru dari admin). null = tidak ada yang cocok.
export function variantFor(name = '') {
  const n = name.toLowerCase()
  if (/plank.*jack/.test(n)) return 'plankjack'
  if (/step.*jack/.test(n)) return 'stepjack'
  if (/jack/.test(n)) return 'jack'
  if (/arm circle|rotasi bahu/.test(n)) return 'armcircle'
  if (/burpee/.test(n)) return /tanpa lompat|no jump/.test(n) ? 'burpeeLow' : 'burpee'
  if (/mountain|climber/.test(n)) return /slow|lambat/.test(n) ? 'climberSlow' : 'climber'
  if (/squat.*jump|jump.*squat|power squat/.test(n)) return 'squatjump'
  if (/squat/.test(n)) return 'squat'
  if (/high knee/.test(n)) return 'highknees'
  if (/march/.test(n)) return 'march'
  if (/plank/.test(n)) return 'plank'
  if (/child/.test(n)) return 'child'
  if (/hamstring|calf|seated/.test(n)) return 'hamstring'
  return null
}