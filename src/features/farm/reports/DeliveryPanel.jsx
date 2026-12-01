import { useNavigate } from 'react-router-dom'
import { t } from '../../../strings/en'
import { actions } from '../../../lib/data'
import { fmtTime } from '../../../lib/time'
import { convOf, unreadIn } from '../../../lib/chat'
import { Icon } from '../../../components/icons'
import { Avatar } from '../../../components/ui'

const ST = { queued: ['clock', 'plain'], sent: ['send', 'plain'], delivered: ['check', 'normal'] }
// Chat with one recipient about this report: the conversation carries the report's subject and date. Unread messages show as text.
function ChatBtn({ s, p, report }) {
  const nav = useNavigate(), cv = convOf(s, s.farm.id, p.id), un = cv ? unreadIn(s, cv, 'farm') : 0
  return <button className="btn" aria-label={t.chat.chatAria(p.name)} onClick={() => { actions.linkChat(s.farm.id, p.id, report.id); nav('/farm/reports', { replace: true, state: { view: report.id } }); nav(`/farm/chat?with=${p.id}`) }}><Icon n="chat" size={18} />{t.chat.chatBtn}{un > 0 && <span className="chip sm new">{t.chat.unreadMsg(un)}</span>}</button>
}
// One row per recipient: Queued, Sent, Delivered, each with icon plus text, and a Chat button.
export default function DeliveryPanel({ s, report }) {
  const rows = s.report_recipients.filter((x) => x.report_id === report.id)
  return <ul className="list" role="status" aria-label={t.report.delivery}>{rows.map((x) => { const p = s.providers.find((q) => q.id === x.provider_id), [ic, cls] = ST[x.status]; return p && <li className="li" key={x.id}>
    <span className="ico-text"><Avatar src={p.logo} name={p.name} size={32} /><span><b>{p.name}</b><br /><span className="cap">{fmtTime(Date.parse(x.updated_at))}</span></span></span>
    <span className="flex"><span className={`chip ${cls}`}><Icon n={ic} size={16} />{t.report[x.status]}</span><ChatBtn s={s} p={p} report={report} /></span></li> })}</ul>
}
