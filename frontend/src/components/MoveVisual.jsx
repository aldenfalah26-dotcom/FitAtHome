import { useEffect, useState } from 'react'
import MoveAnim from './MoveAnim.jsx'
import { useExerciseGif } from '../lib/exercisedb.js'

// Urutan: GIF ExerciseDB -> animasi SVG -> (jika gerakan tak dikenali) videoFallback -> SVG umum.
export default function MoveVisual({ name, playing = true, videoFallback = null }) {
  const gif = useExerciseGif(name)
  const [bad, setBad] = useState(false)
  useEffect(() => setBad(false), [gif])
  return (
    <div className="move-visual">
      {gif && !bad
        ? <img className="mv-gif" src={gif} alt={`Peragaan ${name}`} onError={() => setBad(true)} />
        : videoFallback || <MoveAnim name={name} playing={playing} />}
    </div>
  )
}