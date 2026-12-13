import { useState } from 'react'
import { Dumbbell } from 'lucide-react'

// Menampilkan foto dari /public/images bila ada; jika berkas belum ada, tampil placeholder.
export default function Thumb({ index = 0, className = '', src, alt = '' }) {
  const [bad, setBad] = useState(false)
  if (src && !bad) return <img className={'thumb-img ' + className} src={src} alt={alt} loading="lazy" onError={() => setBad(true)} />
  const hues = [150, 165, 140, 175, 155, 160]
  return <div className={'thumb ' + className} style={{ '--h': hues[index % hues.length] }}><Dumbbell size={40} /></div>
}
