import { useState } from 'react'
import { t } from '../../strings/en'
import { useStore, actions, me } from '../../lib/data'
import { useNow } from '../../lib/time'
import { stockOf, upd } from '../../lib/care'
import { Icon, CATEGORY_ICON, ITEM_ICON, DEFAULT_ITEM_ICON } from '../../components/icons'
import { Modal, StockChip, EmptyState } from '../../components/ui'

const CATS = ['feed', 'supplements', 'supplies', 'medicine']
const whole = (v) => (/^\d{1,5}$/.test(String(v).trim()) ? Number(v) : null) // a whole number, 0 or more
const Err = ({ m }) => m ? <p className="form-err" role="alert">{m}</p> : null

// Item name, category, unit, quantity and low-at level only. There are no dosage, usage or treatment fields.
function AddModal({ onClose }) {
  const [f, setF] = useState({ name: '', category: 'feed', unit: '', quantity: '0', low: '5' }), [e, setE] = useState({})
  const set = (k) => (ev) => setF({ ...f, [k]: ev.target.value })
  const submit = (ev) => {
    ev.preventDefault()
    const q = whole(f.quantity), l = whole(f.low), er = { name: !f.name.trim() && t.inv.errName, unit: !f.unit.trim() && t.inv.errUnit, quantity: q === null && t.inv.errNum, low: l === null && t.inv.errNum }
    setE(er); if (Object.values(er).some(Boolean)) return
    actions.addItem({ name: f.name.trim(), category: f.category, unit: f.unit.trim(), quantity: q, low_at: l, icon: DEFAULT_ITEM_ICON[f.category] }); onClose()
  }
  return <Modal title={t.inv.addTitle} onClose={onClose}><form onSubmit={submit} noValidate>
    <div className="field"><label htmlFor="ia-n">{t.inv.name}</label><input id="ia-n" type="text" maxLength={80} autoFocus value={f.name} onChange={set('name')} /><Err m={e.name} /></div>
    <div className="field"><label htmlFor="ia-c">{t.inv.category}</label><select id="ia-c" value={f.category} onChange={set('category')}>{CATS.map((c) => <option key={c} value={c}>{t.care.cat[c]}</option>)}</select></div>
    <div className="field"><label htmlFor="ia-u">{t.inv.unit}</label><input id="ia-u" type="text" maxLength={20} value={f.unit} onChange={set('unit')} /><Err m={e.unit} /></div>
    <div className="cols2"><div className="field"><label htmlFor="ia-q">{t.inv.qty}</label><input id="ia-q" type="number" inputMode="numeric" min="0" step="1" value={f.quantity} onChange={set('quantity')} /><Err m={e.quantity} /></div>
      <div className="field"><label htmlFor="ia-l">{t.inv.lowAt}</label><input id="ia-l" type="number" inputMode="numeric" min="0" step="1" value={f.low} onChange={set('low')} /><Err m={e.low} /></div></div>
    <div className="flex"><button className="btn primary" type="submit">{t.inv.create}</button><button className="btn" type="button" onClick={onClose}>{t.cancel}</button></div></form></Modal>
}
function SetModal({ item, onClose }) {
  const [v, setV] = useState(String(item.quantity)), [e, setE] = useState('')
  const submit = (ev) => { ev.preventDefault(); const q = whole(v); if (q === null) return setE(t.inv.errNum); actions.stock(item.id, q); onClose() }
  return <Modal title={t.inv.setTitle(item.name)} onClose={onClose}><form onSubmit={submit} noValidate>
    <div className="field"><label htmlFor="is-q">{t.inv.qty}</label><input id="is-q" type="number" inputMode="numeric" min="0" step="1" autoFocus value={v} onChange={(ev) => { setV(ev.target.value); setE('') }} /><Err m={e} /></div>
    <div className="flex"><button className="btn primary" type="submit">{t.inv.save}</button><button className="btn" type="button" onClick={onClose}>{t.cancel}</button></div></form></Modal>
}
function Row({ i, now, onSet, onDel }) {
  return <li className="li inv-row">
    <span className="inv-ico"><Icon n={ITEM_ICON[i.icon] || CATEGORY_ICON[i.category]} size={22} /></span>
    <span className="inv-main"><b>{i.name}</b><span className="cap">{t.care.unit(i.unit)} · {t.inv.lowShort(i.low_at)} · {upd((now - Date.parse(i.updated_at)) / 1000)}</span></span>
    <StockChip state={stockOf(i)} />
    <span className="inv-ctl">
      <button className="btn icon" aria-label={t.inv.dec(i.name)} disabled={i.quantity <= 0} onClick={() => actions.stock(i.id, i.quantity - 1)}><Icon n="minus" size={18} /></button>
      <output className="qty" aria-label={t.inv.quantityNow(i.quantity)}>{i.quantity}</output>
      <button className="btn icon" aria-label={t.inv.inc(i.name)} onClick={() => actions.stock(i.id, i.quantity + 1)}><Icon n="plus" size={18} /></button>
      <button className="btn" onClick={() => onSet(i)}>{t.inv.setQty}</button>
      <button className="btn icon inv-del" aria-label={t.inv.delAria(i.name)} onClick={() => onDel(i)}><Icon n="trash" size={18} /></button></span></li>
}
// Inventory of the signed-in shop: grouped by category, with search and a category filter. Changes show on the Farm side (Products).
export default function Inventory() {
  const s = useStore(), now = useNow(), a = me(s), [q, setQ] = useState(''), [cat, setCat] = useState(''), [mode, setMode] = useState(null) // mode: 'add' | { set } | { del }
  const all = s.inventory_items.filter((i) => i.provider_id === a.provider_id), low = all.filter((i) => stockOf(i) === 'low').length, out = all.filter((i) => stockOf(i) === 'out').length
  const items = all.filter((i) => (!cat || i.category === cat) && i.name.toLowerCase().includes(q.trim().toLowerCase()))
  const addBtn = <button className="btn primary" onClick={() => setMode('add')}><Icon n="plus" size={18} />{t.inv.add}</button>
  return <>
    <div className="head-row"><div><h1>{t.inv.title}</h1><p className="sub">{t.inv.summary(all.length, low, out)}</p></div>{addBtn}</div>
    {all.length === 0 ? <div className="card"><EmptyState icon="package" text={t.inv.emptyAll} action={addBtn} /></div> : <div className="card">
      <div className="inv-filter">
        <div className="field"><label htmlFor="iq">{t.inv.search}</label><input id="iq" type="text" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="field"><label htmlFor="ic">{t.inv.category}</label><select id="ic" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">{t.inv.all}</option>{CATS.map((c) => <option key={c} value={c}>{t.care.cat[c]}</option>)}</select></div></div>
      {items.length === 0 ? <EmptyState icon="search" text={t.inv.none} /> : CATS.map((c) => { const list = items.filter((i) => i.category === c); return list.length > 0 && <section key={c}>
        <h3 className="prod-h"><Icon n={CATEGORY_ICON[c]} size={20} />{t.care.cat[c]}</h3>
        <ul className="list">{list.map((i) => <Row key={i.id} i={i} now={now} onSet={(x) => setMode({ set: x })} onDel={(x) => setMode({ del: x })} />)}</ul></section> })}</div>}
    {mode === 'add' && <AddModal onClose={() => setMode(null)} />}
    {mode && mode.set && <SetModal item={mode.set} onClose={() => setMode(null)} />}
    {mode && mode.del && <Modal title={t.inv.delTitle(mode.del.name)} onClose={() => setMode(null)}><p>{t.inv.delText}</p>
      <div className="flex"><button className="btn primary" onClick={() => { actions.deleteItem(mode.del.id); setMode(null) }}>{t.inv.del}</button><button className="btn" onClick={() => setMode(null)}>{t.cancel}</button></div></Modal>}
  </>
}
