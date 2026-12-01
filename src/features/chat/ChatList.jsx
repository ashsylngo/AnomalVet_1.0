import { useSearchParams } from 'react-router-dom'
import { t } from '../../strings/en'
import { useStore, me } from '../../lib/data'
import { fmtTime, sameDay, dayWord } from '../../lib/time'
import { convOf, lastMsg, unreadIn } from '../../lib/chat'
import { Icon } from '../../components/icons'
import { Avatar, EmptyState } from '../../components/ui'
import Conversation from './Conversation'

const stamp = (at, now) => (sameDay(at, now) ? fmtTime(at) : dayWord(at, now))
// Clinic Chat tab: one conversation per client farm, newest first (farms with no messages last). Tablet and laptop: list and conversation side by side.
// Phone: the conversation opens full screen. The open conversation is kept in the URL (?with=<farm id>).
export default function ChatList() {
  const s = useStore(), a = me(s), [sp, setSp] = useSearchParams(), now = Date.now(), pid = a.provider_id
  const rows = s.clients.filter((x) => x.provider_id === pid).map((cl) => { const c = convOf(s, cl.farm_id, pid), last = c ? lastMsg(s, c) : null; return { cl, last, unread: c ? unreadIn(s, c, 'provider') : 0 } })
    .sort((x, y) => (y.last ? Date.parse(y.last.sent_at) : 0) - (x.last ? Date.parse(x.last.sent_at) : 0))
  const unread = rows.reduce((n, r) => n + r.unread, 0), sel = rows.find((r) => r.cl.farm_id === sp.get('with'))
  return <>
    <div className="head-row"><div><h1>{t.chat.title}</h1><p className="sub">{t.chat.summary(rows.length)}</p></div><span className={`chip ${unread ? 'new' : 'plain'}`}><Icon n={unread ? 'mail' : 'check'} size={16} />{t.chat.unread(unread)}</span></div>
    {rows.length === 0 ? <div className="card"><EmptyState icon="chat" text={t.chat.empty} /></div>
      : <div className={`md ${sel ? 'has-sel' : ''}`}>
        <div className="card md-list"><ul className="list" aria-label={t.chat.list}>{rows.map(({ cl, last, unread: u }) => {
          const on = sel && sel.cl.id === cl.id, prev = last ? last.text : t.chat.noPreview
          return <li key={cl.id}><button className={`btn li rowbtn sent inb ${on ? 'on' : ''}`} aria-current={on ? 'true' : undefined} aria-label={t.chat.open(cl.name, prev, u)} onClick={() => setSp({ with: cl.farm_id })}>
            <Avatar src={cl.logo} name={cl.name} size={40} />
            <span className="srow"><b>{cl.name}</b><span className="cap prev">{prev}</span>{u > 0 && <span className="chip sm new"><Icon n="mail" size={14} />{t.chat.unreadMsg(u)}</span>}</span>
            <span className="inb-end">{last && <span className="cap">{stamp(Date.parse(last.sent_at), now)}</span>}</span></button></li> })}</ul></div>
        <div className="md-detail">{sel
          ? <Conversation key={sel.cl.farm_id} farmId={sel.cl.farm_id} providerId={pid} side="provider" head={<>
            <button className="btn icon phone-only" onClick={() => setSp({}, { replace: true })} aria-label={t.chat.backList} title={t.chat.backList}><Icon n="arrowLeft" size={20} /></button>
            <Avatar src={sel.cl.logo} name={sel.cl.name} size={40} />
            <div><h2>{sel.cl.name}</h2><span className="cap">{sel.cl.contact} · {t.clients.cages(sel.cl.cages)}</span></div></>} />
          : <div className="card"><EmptyState icon="chat" text={t.chat.pick} /></div>}</div>
      </div>}
  </>
}
