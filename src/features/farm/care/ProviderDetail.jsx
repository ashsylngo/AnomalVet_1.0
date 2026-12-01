import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { t } from '../../../strings/en'
import { useStore } from '../../../lib/data'
import { useNow } from '../../../lib/time'
import { provOf, hasKind, vetsOf, stockOf, upd } from '../../../lib/care'
import { convOf, unreadIn } from '../../../lib/chat'
import { Icon, CATEGORY_ICON, ITEM_ICON } from '../../../components/icons'
import { Avatar, AvailChip, KindChips, StockChip, EmptyState } from '../../../components/ui'
import { InfoRow } from './ProviderCard'

const CATS = ['feed', 'supplements', 'supplies', 'medicine']
function Products({ s, p, now }) {
  const items = s.inventory_items.filter((i) => i.provider_id === p.id), last = items.length ? Math.max(...items.map((i) => Date.parse(i.updated_at))) : 0
  return <div className="card"><div className="flex" style={{ justifyContent: 'space-between' }}><h2 style={{ margin: 0 }}>{t.care.products}</h2>{last > 0 && <span className="cap">{upd((now - last) / 1000)}</span>}</div>
    {items.length === 0 ? <EmptyState icon="package" text={t.care.noProducts} /> : CATS.map((c) => { const list = items.filter((i) => i.category === c); return list.length > 0 && <section key={c}>
      <h3 className="prod-h"><Icon n={CATEGORY_ICON[c]} size={20} />{t.care.cat[c]}</h3>
      <ul className="list">{list.map((i) => <li className="li" key={i.id}><span className="ico-text"><Icon n={ITEM_ICON[i.icon] || CATEGORY_ICON[c]} size={20} /><span>{i.name}<br /><span className="cap">{t.care.unit(i.unit)}</span></span></span><StockChip state={stockOf(i)} /></li>)}</ul></section> })}
  </div>
}
// Provider detail: Clinic and Store tabs (a tab is hidden when the provider is not that kind). Products are read-only.
export default function ProviderDetail() {
  const { providerId } = useParams(), [sp, setSp] = useSearchParams(), s = useStore(), now = useNow(), nav = useNavigate(), p = provOf(s, providerId)
  if (!p) return <Navigate to="/farm/care" replace />
  const tabs = ['clinic', 'store'].filter((k) => hasKind(p, k)), tab = tabs.includes(sp.get('tab')) ? sp.get('tab') : tabs[0], vs = vetsOf(s, p.id), cv = convOf(s, s.farm.id, p.id), un = cv ? unreadIn(s, cv, 'farm') : 0
  const key = (e) => { if (tabs.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const n = tabs[(tabs.indexOf(tab) + 1) % tabs.length]; setSp({ tab: n }, { replace: true }); setTimeout(() => document.getElementById(`tab-${n}`)?.focus(), 0) }
  const svc = (k) => p.services.filter((x) => x.kind === k)
  return <>
    <div><Link className="btn" to="/farm/care"><Icon n="arrowLeft" size={18} />{t.care.back}</Link></div>
    <div className="card dhead"><div className="pc-head"><Avatar src={p.logo} name={p.name} size={64} /><div><h1>{p.name}</h1><div className="chips" style={{ marginTop: 'var(--space-2)' }}><KindChips kind={p.kind} /></div></div></div>
      <div className="flex"><button className="btn" onClick={() => nav(`/farm/chat?with=${p.id}`)} aria-label={t.chat.messageAria(p.name)}><Icon n="chat" size={18} />{t.chat.messageBtn}{un > 0 && <span className="chip sm new">{t.chat.unreadMsg(un)}</span>}</button>
        <button className="btn primary" onClick={() => nav('/farm/reports', { state: { compose: { to: [p.id] } } })}><Icon n="send" size={18} />{t.care.sendReport}</button></div></div>
    {tabs.length > 0 && <div className="tabs" role="tablist" aria-label={t.care.tabs} onKeyDown={key}>{tabs.map((k) => <button key={k} id={`tab-${k}`} role="tab" aria-selected={tab === k} aria-controls={`panel-${k}`} tabIndex={tab === k ? 0 : -1} className="tab-b" onClick={() => setSp({ tab: k }, { replace: true })}><Icon n={k === 'clinic' ? 'care' : 'store'} size={18} />{t.care.kind[k]}</button>)}</div>}
    <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="stack">
      {tab === 'clinic' && <div className="cols2">
        <div className="card"><h2>{t.care.vets}</h2><ul className="list">{vs.map((v) => <li className="li" key={v.id}><span className="ico-text"><Icon n="care" size={20} /><span><b>{v.name}</b><br /><span className="cap">{t.care.at(v.shop_name)} · {upd((now - Date.parse(v.updated_at)) / 1000)}</span></span></span><AvailChip state={v.availability} shop={v.shop_name} /></li>)}</ul>
          {vs.every((v) => v.availability === 'unavailable') && <p className="cap" style={{ marginBottom: 0 }}>{t.care.noVet}</p>}</div>
        <div className="card"><InfoRow i="report" k={t.care.services} v={<ul className="plain-ul">{svc('clinic').map((x) => <li key={x.name}>{x.name}</li>)}</ul>} /><InfoRow i="clock" k={t.care.hours} v={p.hours} /><InfoRow i="pin" k={t.care.addr} v={p.address} /><InfoRow i="mail" k={t.care.email} v={p.email} /><InfoRow i="phone" k={t.care.phone} v={p.phone} /><p className="cap" style={{ margin: 0 }}>{t.care.emergency}</p></div></div>}
      {tab === 'store' && <>
        <div className="card"><div className="cols2"><div><InfoRow i="clock" k={t.care.hours} v={p.hours} /><InfoRow i="pin" k={t.care.addr} v={p.address} /></div><div><InfoRow i="mail" k={t.care.email} v={p.email} /><InfoRow i="phone" k={t.care.phone} v={p.phone} /></div></div>
          <InfoRow i="package" k={t.care.services} v={<ul className="plain-ul">{svc('store').map((x) => <li key={x.name}>{x.name}</li>)}</ul>} /></div>
        <Products s={s} p={p} now={now} /></>}
    </div>
  </>
}
