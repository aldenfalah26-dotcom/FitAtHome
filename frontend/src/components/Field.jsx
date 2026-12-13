import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

// Input dengan ikon, label, pesan error, dan tombol lihat/sembunyikan untuk sandi.
export default function Field({ label, hint, icon: Icon, error, type = 'text', rightLabel, ...props }) {
  const id = useId()
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'
  return (
    <div className="field">
      <div className="field-head">
        <label htmlFor={id}>{label}</label>
        {rightLabel}
        {hint && !rightLabel && <span className="field-hint">{hint}</span>}
      </div>
      <div className={'field-box' + (error ? ' has-error' : '')}>
        {Icon && <Icon size={16} className="field-icon" />}
        <input id={id} type={isPassword && show ? 'text' : type} aria-invalid={!!error} {...props} />
        {isPassword && (
          <button type="button" className="eye" onClick={() => setShow(s => !s)} aria-label={show ? 'Sembunyikan sandi' : 'Tampilkan sandi'}>
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  )
}
