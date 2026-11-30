import { t } from '../../../strings/en'
import { fmtDT } from '../../../lib/time'
import { compose, tpl, subjectOf, fmtSize } from '../../../lib/report'
import { Icon } from '../../../components/icons'
import { Photo, SnapChip } from '../../../components/ui'

// A report as the clinic or store reads it, used by the live preview, the send confirmation and the Sent reports detail.
// v = { to: [providers], subject, severity, from, at (ms), body, anomalies: [frozen items], attachments: [{ name, type, size, url? }] }
// Headings are bold elements. Everything the raiser typed is rendered as plain text.
export const viewOf = (s, r) => ({ to: s.report_recipients.filter((x) => x.report_id === r.id).map((x) => s.providers.find((p) => p.id === x.provider_id)).filter(Boolean), subject: subjectOf(r), severity: r.severity, from: r.from_name, at: Date.parse(r.created_at), body: r.body, anomalies: r.anomalies, attachments: r.attachments })
export default function ReportView({ v, s }) {
  const line = tpl(s, 'anomaly_line'), unset = <span className="cap">{t.report.unset}</span>, now = Date.now()
  return <div className="rv">
    <dl className="kv">
      <dt><b>{t.report.to}</b></dt><dd>{v.to.length ? v.to.map((p) => p.name).join(', ') : unset}</dd>
      <dt><b>{t.report.subject}</b></dt><dd>{v.subject || unset}</dd>
      <dt><b>{t.report.sev}</b></dt><dd><span className={`chip sm ${v.severity === 'urgent' ? 'alert' : 'plain'}`}><Icon n={v.severity === 'urgent' ? 'alert' : 'clock'} size={14} />{t.report[v.severity]}</span></dd>
      <dt><b>{t.report.from}</b></dt><dd>{v.from}</dd>
      <dt><b>{t.report.date}</b></dt><dd>{fmtDT(v.at)}</dd>
    </dl>
    <div className="rv-sec"><b className="rv-h">{t.report.message}</b><p className="rv-msg">{v.body || t.report.unset}</p></div>
    {v.anomalies.length > 0 && <div className="rv-sec"><b className="rv-h">{t.report.anoms}</b>
      <ul className="list">{v.anomalies.map((a) => { const k = s.anomaly_catalog.find((x) => x.id === a.kind), at = Date.parse(a.detected_at)
        return <li className="li block anom" key={a.id}>
          {a.snapshot && <figure className="camfig thumb"><Photo src={a.snapshot} alt={a.snap_own ? t.cam.altAnom(k.label, a.cage) : t.cam.alt(a.cage)} /><figcaption><SnapChip at={Date.parse(a.snapshot_at)} now={now} /></figcaption></figure>}
          <div className="anom-body"><b>{k.label}</b><span>{compose(line, { CAGE: a.cage, WHEN: fmtDT(at), PIG: a.pig ? ` ${t.anom.pig} ${a.pig}.` : '', CONF: a.confidence_pct })}</span>{a.note && <span>{a.note}</span>}</div></li> })}</ul>
      <p className="cap flag">{t.flag}</p></div>}
    <div className="rv-sec"><b className="rv-h">{t.report.attach}</b>
      {v.attachments.length === 0 ? <p className="rv-msg">{t.report.none}</p> : <ul className="plain-ul">{v.attachments.map((f, i) => <li key={i}><span className="ico-text"><Icon n={/^image\//.test(f.type) ? 'image' : 'file'} size={16} />{f.name} <span className="cap">({fmtSize(f.size)})</span></span></li>)}</ul>}</div>
  </div>
}
