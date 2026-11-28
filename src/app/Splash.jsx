import { useEffect, useRef } from 'react'
import { GearButton, Logo } from '../components/ui'

// Logo only, about 1.2 s, skippable by tap or key.
export default function Splash({ done, onTools }) {
  const cb = useRef(done)
  cb.current = done
  useEffect(() => {
    const k = (e) => { if (e.key !== 'Tab' && !(e.target.closest && e.target.closest('.gear'))) cb.current() }, o = setTimeout(() => cb.current(), 1200)
    window.addEventListener('keydown', k)
    return () => { clearTimeout(o); window.removeEventListener('keydown', k) }
  }, [])
  return <div className="splash" onClick={done}>
    <Logo kind="logo" />
    <GearButton className="gear-free" onClick={(e) => { e.stopPropagation(); onTools() }} />
  </div>
}
