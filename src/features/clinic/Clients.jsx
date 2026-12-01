import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../../strings/en'
import { useStore, me } from '../../lib/data'
import { useNow, fmtDT, agoText } from '../../lib/time'
import { subjectOf } from '../../lib/report'
import { inboxOf, clientStats } from '../../lib/clinic'
import { convOf, unreadIn } from '../../lib/chat'
import { Icon } from '../../components/icons'
import { Avatar, Drawer, EmptyState, SevChip } from '../../components/ui'
import { InfoRow } from '../farm/care/ProviderCard'

const Unread = ({ n }) => n > 0
  ? <span className="chip new"><Icon n="mail" size={16} />{t.clients.unread(n)}</span>
  : <span className="chip plain"><Icon n="check" size={16} />{t.clients.noUnread}</span>
const Facts = ({ c, st, now }) => <>
  <InfoRow i="clients" k={t.clients.contact} v={c.contact} /><InfoRow i="phone" k={t.clients.phone} v={c.phone} />
  <InfoRow i="clock" k={t.clients.last} v={st.last ? agoText((now - st.last) / 1000) : t.clients.none} /></>

// Client detail: the farm's report history with this shop. A row opens that report in the inbox.
function ClientDrawer({ c, st, now, onClose }) {
  const nav = useNavigate(), s = useStore(), cv = convOf(s, c.farm_id, c.provider_id), un = cv ? unreadIn(s, cv, 'provider') : 0
  return <Drawer title={c.name} onClose={onClose}>
    <div className="pc-head" style={{ marginBottom: 'var(--space-4)' }}><Avatar src={c.logo} name={c.name} size={64} /><div><h3>{c.name}</h3><span className="cap">{t.clients.cages(c.cages)}</span></div></div>
    <Facts c={c} st={st} now={now} /><InfoRow i="mail" k={t.clients.email} v={c.email} />
    <button className="btn primary" onClick={() => nav(`/clinic/chat?with=${c.farm_id}`)}><Icon n="chat" size={18} />{t.chat.openChat}{un > 0 && <span className="chip sm new">{t.chat.unreadMsg(un)}</span>}</button>
    <h3 className="sec-h">{t.clients.history}</h3>
    {st.reports.length === 0 ? <EmptyState icon="report" text={t.clients.historyEmpty} /> : <ul className="list">{st.reports.map((r) => <li key={r.id}>
      <button className="btn li rowbtn sent" onClick={() => nav(`/clinic/reports?r=${r.id}`)} aria-label={t.clients.openReport(subjectOf(r))}>
        <span className="srow"><b>{subjectOf(r)}</b><span className="cap">{fmtDT(Date.parse(r.created_at))}</span></span>
        <span className="inb-end">{!r.read_by_provider && <span className="chip sm new">{t.inbox.isNew}</span>}<SevChip sev={r.severity} /></span></button></li>)}</ul>}
  </Drawer>
}
// Clients: one card per client farm with logo, contact, cages, last report time and the unread count (text, not color alone).
export default function Clients() {
  const s = useStore(), now = useNow(), a = me(s), [open, setOpen] = useState(null), inbox = inboxOf(s, a.provider_id), list = s.clients.filter((c) => c.provider_id === a.provider_id)
  const stats = (c) => clientStats(inbox, c), sel = list.find((c) => c.id === open)
  return <>
    <div><h1>{t.clients.title}</h1><p className="sub">{t.clients.summary(list.length)}</p></div>
    {list.length === 0 ? <div className="card"><EmptyState icon="clients" text={t.clients.empty} /></div> : <div className="cards">{list.map((c) => { const st = stats(c)
      return <article className="card pcard" key={c.id} aria-label={c.name}>
        <div className="pc-head"><Avatar src={c.logo} name={c.name} size={40} /><div><h3>{c.name}</h3><span className="cap">{t.clients.cages(c.cages)}</span></div></div>
        <div><Facts c={c} st={st} now={now} /></div>
        <div className="chips"><Unread n={st.unread} /></div>
        <div className="pc-foot"><button className="btn primary" onClick={() => setOpen(c.id)} aria-label={t.clients.viewAria(c.name)}>{t.clients.view}</button></div></article> })}</div>}
    {sel && <ClientDrawer c={sel} st={stats(sel)} now={now} onClose={() => setOpen(null)} />}
  </>
}
