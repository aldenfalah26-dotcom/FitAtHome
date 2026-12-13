import { useEffect, useRef, useState } from 'react'
import { ANIMS, variantFor } from '../lib/moveAnim.js'

const smooth = t => t * t * (3 - 2 * t)
function sample(anim, tNorm) {
  const n = anim.frames.length
  const x = tNorm * n, i = Math.floor(x) % n
  let f = x - Math.floor(x)
  if (anim.ease) f = smooth(f)
  const a = anim.frames[i], b = anim.frames[(i + 1) % n]
  return a.map((v, k) => v + (b[k] - v) * f)
}

// Figur garis beranimasi (cadangan bila GIF ExerciseDB tidak tersedia).
export default function MoveAnim({ name, playing = true, className = '' }) {
  const anim = ANIMS[variantFor(name) || 'generic']
  const [pose, setPose] = useState(() => anim.frames[0])
  const t0 = useRef(0)
  const reduce = useRef(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    setPose(anim.frames[0])
    if (!playing || reduce.current) return
    let raf
    const loop = ts => {
      if (!t0.current) t0.current = ts
      setPose(sample(anim, ((ts - t0.current) / 1000 / anim.period) % 1))
      raf = requestAnimationFrame(loop)
    }
    t0.current = 0
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [anim, playing])

  const [hx, hy, nx, ny, px, py, lex, ley, lhx, lhy, rex, rey, rhx, rhy, lkx, lky, lfx, lfy, rkx, rky, rfx, rfy] = pose
  const L = (...p) => <polyline points={p.join(' ')} />
  const lift = Math.min(0, hy - 40) // saat melompat, bayangan tetap di lantai
  return (
    <svg className={'move-anim ' + className} viewBox={anim.view || '0 0 200 200'} role="img" aria-label={`Animasi gerakan ${name || ''}`}>
      <line x1="14" y1="182" x2="186" y2="182" className="ma-floor" />
      <ellipse cx={px} cy="182" rx={Math.max(8, 24 + lift / 3)} ry="3" className="ma-shadow" />
      <g className="ma-body" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {L(nx, ny, px, py)}
        {L(nx, ny, lex, ley, lhx, lhy)}
        {L(nx, ny, rex, rey, rhx, rhy)}
        {L(px, py, lkx, lky, lfx, lfy)}
        {L(px, py, rkx, rky, rfx, rfy)}
        <circle cx={hx} cy={hy} r="11" className="ma-head" />
      </g>
    </svg>
  )
}