import { useState } from 'react'
import { t } from '../../strings/en'
import { useStore, actions, me } from '../../lib/data'
import { useNow } from '../../lib/time'
import { provOf, hasKind, vetsOf, upd } from '../../lib/care'
import { Icon } from '../../components/icons'
import { Avatar, AvailChip, KindChips } from '../../components/ui'

const AVAIL = ['online_remote', 'onsite', 'unavailable'], AVAIL_ICON = { online_remote: 'video', onsite: 'pin', unavailable: 'userX' }
const lines = (v) => v.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 12)
const names = (p, k) => p.services.filter((x) => x.kind === k).map((x) => x.name).join('\n')

// Shop card (the notes' "Clinic Home"): every field is an editable text input. Saved with the button.
function ShopCard({ p }) {
  const [f, setF] = useState({ name: p.name, hours: p.hours, address: p.address, email: p.email, phone: p.phone, clinic: names(p, 'clinic'), store: names(p, 'store') }), [err, setErr] = useState(''), [ok, setOk] = useState(false)
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setOk(false); setErr('') }
  const save = (e) => {
    e.preventDefault()
    if (!f.name.trim()) return setErr(t.vet.errName)
    const keep = (k) => p.services.filter((x) => x.kind === k), pick = (k) => (hasKind(p, k) ? lines(f[k]).map((name) => ({ name: name.slice(0, 80), kind: k })) : keep(k))
    actions.saveShop({ name: f.name.trim(), hours: f.hours.trim(), address: f.address.trim(), email: f.email.trim(), phone: f.phone.trim(), services: [...pick('clinic'), ...pick('store')] }); setOk(true)
  }
  // Plain functions, not components, so an input keeps focus while the user types.
  const fld = (id, k, label, type = 'text', max = 120) => <div className="field"><label htmlFor={`vp-${id}`}>{label}</label><input id={`vp-${id}`} type={type} maxLength={max} value={f[k]} onChange={set(k)} /></div>
  const area = (id, k, label) => <div className="field"><label htmlFor={`vp-${id}`}>{label}</label><textarea id={`vp-${id}`} rows={4} value={f[k]} onChange={set(k)} /><span className="cap">{t.vet.svcHint}</span></div>
  return <form className="card" onSubmit={save} noValidate>
    <div className="pc-head" style={{ marginBottom: 'var(--space-4)' }}><Avatar src={p.logo} name={p.name} size={64} /><div><h2 style={{ margin: 0 }}>{t.vet.shop}</h2><div className="chips" style={{ marginTop: 'var(--space-2)' }}><KindChips kind={p.kind} /></div></div></div>
    <div className="shop-grid">{fld('n', 'name', t.vet.shopName, 'text', 80)}{fld('h', 'hours', t.vet.hours)}{fld('a', 'address', t.vet.addr)}{fld('e', 'email', t.vet.email, 'email')}{fld('p', 'phone', t.vet.phone, 'tel', 30)}
      {hasKind(p, 'clinic') && area('sc', 'clinic', t.vet.svcClinic)}{hasKind(p, 'store') && area('ss', 'store', t.vet.svcStore)}</div>
    {err && <p className="form-err" role="alert">{err}</p>}
    <div className="flex"><button className="btn primary" type="submit">{t.vet.save}</button>{ok && <span className="ico-text" role="status"><Icon n="check" size={18} />{t.vet.saved}</span>}</div></form>
}
// Veterinarian card: availability applies at once and shows on the Farm side.
function VetCard({ v, now }) {
  // Arrow keys move the choice, as in a radio group (the selected option is the one tab stop).
  const arrow = (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return
    e.preventDefault(); const n = AVAIL[(AVAIL.indexOf(v.availability) + d + AVAIL.length) % AVAIL.length]
    actions.setAvail(v.id, n); setTimeout(() => document.getElementById(`av-${v.id}-${n}`)?.focus(), 0)
  }
  return <li className="li block vet-card">
    <div className="head-row"><span className="ico-text"><Icon n="care" size={20} /><span><b>{v.name}</b><br /><span className="cap">{t.care.at(v.shop_name)} · {upd((now - Date.parse(v.updated_at)) / 1000)}</span></span></span><AvailChip state={v.availability} shop={v.shop_name} /></div>
    <div className="seg avail-seg" role="radiogroup" aria-label={t.vet.availOf(v.name)} onKeyDown={arrow}>{AVAIL.map((k) => <button key={k} id={`av-${v.id}-${k}`} type="button" role="radio" aria-checked={v.availability === k} tabIndex={v.availability === k ? 0 : -1} className={`seg-b ${v.availability === k ? 'on' : ''}`} onClick={() => actions.setAvail(v.id, k)}><Icon n={AVAIL_ICON[k]} size={16} />{t.vet.opts[k]}</button>)}</div></li>
}
export default function VetProfile() {
  const s = useStore(), now = useNow(), p = provOf(s, me(s).provider_id), vs = vetsOf(s, p.id)
  return <>
    <h1>{t.vet.title}</h1>
    <ShopCard p={p} />
    <div className="card"><h2>{t.vet.vets}</h2><p className="cap" style={{ marginTop: 0 }}>{t.vet.vetsHint}</p>
      {vs.length === 0 ? <p className="sub">{t.vet.empty}</p> : <ul className="list">{vs.map((v) => <VetCard key={v.id} v={v} now={now} />)}</ul>}</div>
  </>
}
