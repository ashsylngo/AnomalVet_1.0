import { t } from '../../../strings/en'
import { fmtTime } from '../../../lib/time'
import { Icon } from '../../../components/icons'
import { Avatar } from '../../../components/ui'

const ST = { queued: ['clock', 'plain'], sent: ['send', 'plain'], delivered: ['check', 'normal'] }
// One row per recipient: Queued, Sent, Delivered, each with icon plus text.
export default function DeliveryPanel({ s, report }) {
  const rows = s.report_recipients.filter((x) => x.report_id === report.id)
  return <ul className="list" role="status" aria-label={t.report.delivery}>{rows.map((x) => { const p = s.providers.find((q) => q.id === x.provider_id), [ic, cls] = ST[x.status]; return p && <li className="li" key={x.id}>
    <span className="ico-text"><Avatar src={p.logo} name={p.name} size={32} /><span><b>{p.name}</b><br /><span className="cap">{fmtTime(Date.parse(x.updated_at))}</span></span></span>
    <span className={`chip ${cls}`}><Icon n={ic} size={16} />{t.report[x.status]}</span></li> })}</ul>
}
