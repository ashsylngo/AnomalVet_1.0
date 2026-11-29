import { useState } from 'react'
import { t } from '../../../strings/en'
import { vetsOf, vetState, hasKind } from '../../../lib/care'
import { Icon } from '../../../components/icons'
import { Avatar, AvailChip, KindChips } from '../../../components/ui'

// To: many recipients from a scrollable list with search. Selected recipients show as removable chips.
export default function ToPicker({ s, value, onChange, error }) {
  const [q, setQ] = useState(''), list = s.providers.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()))
  const toggle = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id])
  return <fieldset className="field"><legend>{t.report.to}</legend>
    <p className="cap" style={{ margin: 0 }}>{t.composer.toHint}</p>
    {value.length > 0 && <div className="chips" aria-label={t.composer.toSelected}>{value.map((id) => { const p = s.providers.find((x) => x.id === id); return p && <button type="button" key={id} className="chip plain chip-btn" onClick={() => toggle(id)} aria-label={t.composer.toRemove(p.name)}>{p.name}<Icon n="close" size={16} /></button> })}</div>}
    <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.composer.toSearch} aria-label={t.composer.toSearch} />
    <ul className="pick-list" aria-label={t.composer.toList}>
      {list.length === 0 && <li className="cap" style={{ padding: 'var(--space-3)' }}>{t.composer.toNone}</li>}
      {list.map((p) => <li key={p.id}><label className="pick"><input type="checkbox" checked={value.includes(p.id)} onChange={() => toggle(p.id)} /><Avatar src={p.logo} name={p.name} size={40} />
        <span className="pick-body"><b>{p.name}</b><span className="chips"><KindChips kind={p.kind} />{hasKind(p, 'clinic') && <AvailChip state={vetState(vetsOf(s, p.id))} shop={p.name} />}</span></span></label></li>)}
    </ul>
    {error && <p className="form-err" role="alert">{error}</p>}</fieldset>
}
