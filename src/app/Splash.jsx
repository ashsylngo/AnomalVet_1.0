import { useEffect, useRef, useState } from 'react'
import { t } from '../strings/en'
import { Banner, Icon, Logo } from '../components/ui'

export default function Splash({ done }) {
  const [n, setN] = useState(0), cb = useRef(done)
  cb.current = done
  useEffect(() => {
    const k = () => cb.current(), iv = setInterval(() => setN((x) => x + 1), 600), o = setTimeout(() => cb.current(), 2800)
    window.addEventListener('keydown', k)
    return () => { clearInterval(iv); clearTimeout(o); window.removeEventListener('keydown', k) }
  }, [])
  return <div className="splash" onClick={done} role="button" tabIndex={0} aria-label={t.splash.skip}>
    <Banner />
    <Logo kind="logo" />
    <ul>{t.splash.lines.slice(0, n).map((l) => <li key={l}><Icon n="check" size={16} /> {l}: {t.splash.ok}</li>)}</ul>
    <span className="cap">{t.splash.skip}</span>
  </div>
}
