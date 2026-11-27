import { useEffect, useState } from 'react'
import { t } from '../strings/en'
import { fmtTime, agoText } from '../lib/time'
const P = {
  camera: <><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  cameraOff: <><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /><path d="M3 3l18 18" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  alert: <><path d="M12 3l10 18H2z" /><path d="M12 10v5M12 18v.5" /></>,
  home: <path d="M3 11l9-8 9 8v10H3z" />,
  cages: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></>,
  report: <><path d="M6 3h9l4 4v14H6z" /><path d="M9 12h7M9 16h7" /></>,
  care: <path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z" />,
  clients: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6" /><path d="M16 5a3.5 3.5 0 010 7M18 14c2.5.6 3.5 2.6 3.5 6" /></>,
  inventory: <><path d="M3 8l9-5 9 5v10l-9 5-9-5z" /><path d="M3 8l9 5 9-5M12 13v10" /></>,
  profile: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="11" r="2.5" /><path d="M5 17c.5-2 2-3 4-3s3.5 1 4 3M15 9h4M15 13h4" /></>,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  swap: <path d="M4 8h14l-3-3M20 16H6l3 3" />,
  tools: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  off: <><circle cx="12" cy="12" r="9" /><path d="M5 5l14 14" /></>,
  live: <circle cx="12" cy="12" r="5" />,
}
export const Icon = ({ n, size = 20 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>
const TI = { normal: 'check', watch: 'eye', alert: 'alert' }, FI = { live: 'live', stale: 'clock', offline: 'off' }
export const StatusBadge = ({ tier }) => <span className={`chip ${tier}`}><Icon n={TI[tier]} size={16} />{t.tier[tier]}</span>
export const FreshBadge = ({ state }) => <span className={`chip ${state}`}><Icon n={FI[state]} size={16} />{t.fresh[state]}</span>
export function Logo({ kind }) {
  const [bad, setBad] = useState(false)
  if (bad) return <span className="wordmark">{t.app} <small>TEMP</small></span> /* TEMP wordmark: logo file missing */
  return <img src={`${import.meta.env.BASE_URL}brand/${kind === 'logo' ? 'anomalvet-logo.png' : 'anomalvet-mark.png'}`} alt={t.app} onError={() => setBad(true)} />
}
export function CameraPlaceholder({ cage, ok = true, size = 'lg' }) {
  if (size === 'sm') return <div className="cam sm" role="img" aria-label={ok ? t.cam.small : t.cam.none}><Icon n={ok ? 'camera' : 'cameraOff'} size={28} /></div>
  const lg = size === 'lg'
  return <div className={`cam ${size}`} role="img" aria-label={lg ? t.cam.title(cage) : t.cam.snapTitle}>
    <Icon n={ok ? 'camera' : 'cameraOff'} size={lg ? 56 : 40} />
    <strong>{lg ? t.cam.title(cage) : t.cam.snapTitle}</strong>
    <span>{ok ? (lg ? t.cam.lg : t.cam.snap) : t.cam.none}</span>
    {lg && <span className="state"><Icon n={ok ? 'camera' : 'cameraOff'} size={16} />{ok ? t.cam.online : t.cam.offline}</span>}
  </div>
}
export function Modal({ title, onClose, children }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onClose])
  return <div className="scrim" onClick={onClose}><div className="dlg" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}><h2>{title}</h2>{children}</div></div>
}
export function Drawer({ title, onClose, children }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onClose])
  return <aside className="drawer" role="dialog" aria-label={title}><div className="flex" style={{ justifyContent: 'space-between' }}><h2>{title}</h2><button className="btn" onClick={onClose}>{t.close}</button></div>{children}</aside>
}
export const LastFeeding = ({ f, now }) => !f ? <b>{t.home.feedNone}</b> : <><span className="fd">{t.home.feedStart} {fmtTime(Date.parse(f.started_at))}</span><span className="fd">{f.ended_at ? `${t.home.feedEnd} ${fmtTime(Date.parse(f.ended_at))}` : t.home.feedBusy}</span><span className="cap">{agoText((now - Date.parse(f.ended_at || f.started_at)) / 1000)}</span></>
export const Banner = () => <div className="banner" role="note">{t.banner}</div>
export const Spinner = () => <div className="center" role="status"><div className="spin" />{t.loading}</div>
export const EmptyState = ({ text }) => <div className="center">{text}</div>
export const ErrorState = ({ retry }) => <div className="center" role="alert"><Icon n="alert" size={32} />{t.err}<button className="btn primary" onClick={retry}>{t.retry}</button></div>
