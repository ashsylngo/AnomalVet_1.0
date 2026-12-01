import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../strings/en'
import { useStore, actions } from '../lib/data'
import { useNow, fmtTime, dayWord, agoText } from '../lib/time'
import { chatPath } from '../lib/chat'
import { Icon, CATEGORY_ICON } from './icons'
import { Drawer, EmptyState } from './ui'

const KIND_ICON = { feeding_time: CATEGORY_ICON.feed, feeding_done: 'check', feeding_missed: 'eye', anomaly: 'alert', report: 'report', report_in: 'mail', avail: 'care', chat: 'chat' }
// Notification bell for the Farm and Clinic accounts: an unread count (number plus icon) and a drawer. In-app only, no push.
export default function Bell({ role }) {
  const s = useStore(), now = useNow(), nav = useNavigate(), [open, setOpen] = useState(false)
  const list = s.notifications.filter((n) => n.role === role), unread = list.filter((n) => !n.read).length
  return <>
    <button className="bell-btn" onClick={() => setOpen(true)} aria-label={t.bell.label(unread)} title={t.bell.title}><Icon n="bell" size={20} />{unread > 0 && <span className="bell-n">{unread > 9 ? '9+' : unread}</span>}</button>
    {open && <Drawer title={t.bell.title} onClose={() => setOpen(false)}>
      {list.length === 0 ? <EmptyState icon="bell" text={t.bell.empty} /> : <>
        <p><button className="btn" disabled={!unread} onClick={() => actions.markAllRead(role)}>{t.bell.markAll}</button></p>
        <ul className="list">{list.map((n) => { const at = Date.parse(n.created_at); return <li key={n.id}><button className={`btn li rowbtn notif ${n.read ? '' : 'unread'}`} onClick={() => { actions.markRead(n.id); const c = n.kind === 'chat' && s.conversations.find((x) => x.id === n.conv); if (c) { setOpen(false); nav(chatPath(role, c)) } }}>
          <span className="ico-text"><Icon n={KIND_ICON[n.kind] || 'bell'} size={18} /><span>{n.text}<br /><span className="cap">{dayWord(at, now)}, {fmtTime(at)} · {agoText((now - at) / 1000)}</span></span></span>
          {!n.read && <span className="chip new">{t.bell.fresh}</span>}</button></li> })}</ul></>}
    </Drawer>}
  </>
}
