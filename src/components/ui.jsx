import { useEffect, useRef, useState } from 'react'
import { t } from '../strings/en'
import { fmtTime, agoText, sameDay, dayWord } from '../lib/time'
import { PHOTO } from '../lib/media'
import { Icon } from './icons'

const TI = { normal: 'check', watch: 'eye', alert: 'alert' }, FI = { live: 'live', stale: 'clock', offline: 'off' }
export const StatusBadge = ({ tier }) => <span className={`chip ${tier}`}><Icon n={TI[tier]} size={16} />{t.tier[tier]}</span>
export const FreshBadge = ({ state }) => <span className={`chip ${state}`}><Icon n={FI[state]} size={16} />{t.fresh[state]}</span>

// AnomalVet logo, used as supplied. kind: 'logo' or 'mark'.
export function Logo({ kind }) {
  const [bad, setBad] = useState(false)
  if (bad) return <span className="wordmark">{t.app}</span> /* TEMP wordmark: logo file missing */
  return <img src={`${import.meta.env.BASE_URL}brand/${kind === 'logo' ? 'anomalvet-logo.png' : 'anomalvet-mark.png'}`} alt={t.app} onError={() => setBad(true)} />
}
export const initials = (n) => n.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join('')
// Logo of a fictional account. A missing file falls back to an initials avatar.
export function Avatar({ src, name, size = 40 }) {
  const [bad, setBad] = useState(false), st = { width: size, height: size, fontSize: Math.round(size * 0.38) }
  return src && !bad
    ? <img className="avatar" style={st} src={`${import.meta.env.BASE_URL}media/logos/${src}`} alt={t.account.logo(name)} width={size} height={size} onError={() => setBad(true)} />
    : <span className="avatar init" style={st} role="img" aria-label={t.account.logo(name)}>{initials(name)}</span>
}
export const GearButton = ({ onClick, className = '' }) => import.meta.env.VITE_DEMO_TOOLS === 'false' ? null
  : <button className={`gear ${className}`} onClick={onClick} aria-label={t.gear.open} title={t.gear.title}><Icon n="gear" size={20} /></button>

export function AccountMenu({ account, onSignOut }) {
  const [open, setOpen] = useState(false), ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const out = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }, k = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', out); document.addEventListener('keydown', k)
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', k) }
  }, [open])
  return <div className="acct" ref={ref}>
    <button className="acct-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="true" aria-label={t.account.menu}>
      <span className="avatar init" style={{ width: 32, height: 32, fontSize: 13 }} aria-hidden="true">{initials(account.display_name)}</span>
      <span className="acct-name">{account.menu_name}</span><Icon n="down" size={16} /></button>
    {open && <div className="pop" role="group" aria-label={t.account.menu}>
      <div className="pop-head"><Avatar src={account.logo} name={account.org_name} size={64} /><div><b>{account.display_name}</b><span className="cap">{t.roles[account.role]}</span></div></div>
      <button className="btn pop-out" onClick={onSignOut}><Icon n="signout" size={18} />{t.account.signOut}</button></div>}
  </div>
}

// A supplied photo from public/media. A missing or unreadable file shows the neutral fallback, never a broken-image icon. Nothing is drawn on the photo.
export function Photo({ src, alt }) {
  const [bad, setBad] = useState(false), [w, h] = PHOTO[src] || [1280, 960]
  useEffect(() => setBad(false), [src])
  return bad ? <div className="ph-miss" role="img" aria-label={t.cam.noSnap}><Icon n="camera" size={24} /><span>{t.cam.noSnap}</span></div>
    : <img className="ph" src={`${import.meta.env.BASE_URL}media/${src}`} alt={alt} width={w} height={h} loading="lazy" onError={() => setBad(true)} />
}
// Capture-time chip, for example "Snapshot 7:05 AM". It sits under the photo, not on it.
export const SnapChip = ({ at, now }) => <span className="chip snap"><Icon n="clock" size={14} />{t.cam.snap(sameDay(at, now) ? '' : dayWord(at, now), fmtTime(at))}</span>
// Camera panel. c is the cage record (snapshot, snapshot_at, camera_ok). Camera off: no photo. No file or no capture time: neutral fallback.
export function CameraPanel({ cage, c, now = Date.now(), size = 'lg' }) {
  const ok = c ? c.camera_ok : true, lg = size === 'lg', sm = size === 'sm'
  if (!ok || !c || !c.snapshot || !c.snapshot_at) return <div className={`cam ${size}`} role="img" aria-label={ok ? t.cam.noSnap : t.cam.none}>
    <Icon n={ok ? 'camera' : 'cameraOff'} size={sm ? 24 : lg ? 40 : 28} />
    {sm ? <span className="cap">{ok ? t.cam.noSnap : t.cam.none}</span> : <strong>{ok ? t.cam.noSnap : t.cam.none}</strong>}
    {lg && <span className="state"><Icon n={ok ? 'camera' : 'cameraOff'} size={16} />{t.cam.title(cage)} · {ok ? t.cam.online : t.cam.offline}</span>}
  </div>
  return <figure className={`camfig ${size}`}><Photo src={c.snapshot} alt={t.cam.alt(cage)} />
    <figcaption><SnapChip at={Date.parse(c.snapshot_at)} now={now} />{!sm && <span className="state"><Icon n="camera" size={16} />{t.cam.title(cage)} · {t.cam.online}</span>}</figcaption></figure>
}
export function Modal({ title, onClose, children }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onClose])
  return <div className="scrim" onClick={onClose}><div className="dlg" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}><h2>{title}</h2>{children}</div></div>
}
export function Drawer({ title, onClose, children }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onClose])
  return <><div className="veil" onClick={onClose} /><aside className="drawer" role="dialog" aria-label={title}><div className="drawer-head"><h2>{title}</h2><button className="btn icon" onClick={onClose} aria-label={t.close}><Icon n="close" size={20} /></button></div>{children}</aside></>
}
export const LastFeeding = ({ f, now }) => !f ? <b>{t.home.feedNone}</b> : <><span className="fd">{t.home.feedStart} {fmtTime(Date.parse(f.started_at))}</span><span className="fd">{f.ended_at ? `${t.home.feedEnd} ${fmtTime(Date.parse(f.ended_at))}` : t.home.feedBusy}</span><span className="cap">{agoText((now - Date.parse(f.ended_at || f.started_at)) / 1000)}</span></>
// Loading: skeleton cards, not a lone spinner.
export const Skeleton = () => <div className="stack" role="status" aria-label={t.loading}>{[0, 1, 2].map((i) => <div className="card skel" key={i}><i /><i /><i /></div>)}</div>
export const EmptyState = ({ text, icon = 'cages', action }) => <div className="center"><Icon n={icon} size={32} /><p>{text}</p>{action}</div>
export const ErrorState = ({ retry }) => <div className="center" role="alert"><Icon n="alert" size={32} /><p>{t.err}</p><button className="btn primary" onClick={retry}>{t.retry}</button></div>
// Availability, kind and stock chips: always icon plus text, never color alone.
const AI = { online_remote: 'video', onsite: 'pin', unavailable: 'userX' }, KI = { clinic: 'care', store: 'store' }, SI = { in: 'check', low: 'arrowDown', out: 'circleX' }, SC = { in: 'normal', low: 'watch', out: 'alert' }
export const AvailChip = ({ state, shop }) => <span className={`chip wrap avail ${state}`}><Icon n={AI[state]} size={16} />{state === 'onsite' ? t.care.avail.onsite(shop) : t.care.avail[state]}</span>
export const KindChips = ({ kind }) => (kind === 'both' ? ['clinic', 'store'] : [kind]).map((k) => <span className="chip plain" key={k}><Icon n={KI[k]} size={16} />{t.care.kind[k]}</span>)
export const StockChip = ({ state }) => <span className={`chip ${SC[state]}`}><Icon n={SI[state]} size={16} />{t.care.stock[state]}</span>
export const SevChip = ({ sev }) => <span className={`chip sm ${sev === 'urgent' ? 'alert' : 'plain'}`}><Icon n={sev === 'urgent' ? 'alert' : 'clock'} size={14} />{t.report[sev]}</span>
