import { t } from '../../../strings/en'
import { useStore } from '../../../lib/data'
import { fmtDT } from '../../../lib/time'
import { subjectOf } from '../../../lib/report'
import { Icon } from '../../../components/icons'
import { EmptyState } from '../../../components/ui'
import DeliveryPanel from './DeliveryPanel'
import ReportView, { viewOf } from './ReportView'

const SIC = { queued: 'clock', sent: 'send', delivered: 'check' }
// Sent reports: time, subject, severity, recipients with their status, attachment count. A row opens the full report.
export function SentReports({ onOpen }) {
  const s = useStore(), mine = s.reports.filter((r) => r.farm_id === s.farm.id) // reports from other client farms belong to the clinic inbox
  return <div className="card"><h2>{t.report.sentList}</h2>
    {mine.length === 0 ? <EmptyState icon="report" text={t.report.empty} /> : <ul className="list">{mine.map((r) => { const rows = s.report_recipients.filter((x) => x.report_id === r.id)
      return <li key={r.id}><button className="btn li rowbtn sent" onClick={() => onOpen(r.id)} aria-label={t.report.view(subjectOf(r))}>
        <span className="srow"><b>{subjectOf(r)}</b><span className="cap">{fmtDT(Date.parse(r.created_at))}{r.attachments.length > 0 ? ` · ${t.report.files(r.attachments.length)}` : ''}</span>
          <span className="chips">{rows.map((x) => { const p = s.providers.find((q) => q.id === x.provider_id); return p && <span className="chip sm plain" key={x.id}><Icon n={SIC[x.status]} size={14} />{p.name}: {t.report[x.status]}</span> })}</span></span>
        <span className={`chip sm ${r.severity === 'urgent' ? 'alert' : 'plain'}`}><Icon n={r.severity === 'urgent' ? 'alert' : 'clock'} size={14} />{t.report[r.severity]}</span></button></li> })}</ul>}</div>
}
// Full email view of one sent report with the delivery status per recipient.
export function ReportDetail({ id, fresh, onBack, onNew }) {
  const s = useStore(), r = s.reports.find((x) => x.id === id)
  if (!r) return <><button className="btn" onClick={onBack}><Icon n="arrowLeft" size={18} />{t.report.backList}</button><EmptyState icon="report" text={t.report.empty} /></>
  return <>
    <div className="flex"><button className="btn" onClick={onBack}><Icon n="arrowLeft" size={18} />{t.report.backList}</button>{fresh && <button className="btn primary" onClick={onNew}>{t.report.newAnother}</button>}</div>
    {fresh && <div className="card suggest" role="status"><b>{t.report.sentTitle}</b><br /><span className="cap">{t.report.sentSub}</span></div>}
    <div className="compose"><div className="card"><h2>{t.report.delivery}</h2><DeliveryPanel s={s} report={r} /></div><div className="card"><h2>{subjectOf(r)}</h2><ReportView v={viewOf(s, r)} s={s} /></div></div>
  </>
}
