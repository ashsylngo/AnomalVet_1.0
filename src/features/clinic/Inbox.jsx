import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { t } from '../../strings/en'
import { useStore, actions, me } from '../../lib/data'
import { fmtDT } from '../../lib/time'
import { subjectOf } from '../../lib/report'
import { inboxOf, unreadOf, farmName } from '../../lib/clinic'
import { Icon } from '../../components/icons'
import { Avatar, EmptyState, SevChip } from '../../components/ui'
import ReportView, { viewOf } from '../farm/reports/ReportView'

// Reports inbox: received reports, newest first, unread marked with the text "New". Opening a report reads it.
// Tablet and laptop: list and report side by side. Phone: the report opens full screen. The open report is kept in the URL (?r=).
export default function Inbox() {
  const s = useStore(), a = me(s), nav = useNavigate(), [sp, setSp] = useSearchParams(), list = inboxOf(s, a.provider_id), unread = unreadOf(list), sel = list.find((r) => r.id === sp.get('r'))
  useEffect(() => { if (sel && !sel.read_by_provider) actions.readReport(sel.id) }, [sel && sel.id]) // eslint-disable-line
  const logo = (r) => (s.clients.find((c) => c.farm_id === r.farm_id) || {}).logo
  return <>
    <div className="head-row"><h1>{t.inbox.title}</h1><span className={`chip ${unread ? 'new' : 'plain'}`}><Icon n={unread ? 'mail' : 'check'} size={16} />{t.inbox.unread(unread)}</span></div>
    {list.length === 0 ? <div className="card"><EmptyState icon="mail" text={t.inbox.empty} /><p className="cap" style={{ textAlign: 'center', margin: 0 }}>{t.inbox.emptyHint}</p></div>
      : <div className={`md ${sel ? 'has-sel' : ''}`}>
        <div className="card md-list"><ul className="list" aria-label={t.inbox.list}>{list.map((r) => <li key={r.id}>
          <button className={`btn li rowbtn sent inb ${sel && sel.id === r.id ? 'on' : ''}`} aria-current={sel && sel.id === r.id ? 'true' : undefined} aria-label={t.inbox.open(subjectOf(r), farmName(r))} onClick={() => setSp({ r: r.id })}>
            <Avatar src={logo(r)} name={farmName(r)} size={40} />
            <span className="srow"><b>{subjectOf(r)}</b><span className="cap">{farmName(r)}</span><span className="cap">{fmtDT(Date.parse(r.created_at))}{r.attachments.length > 0 ? ` · ${t.report.files(r.attachments.length)}` : ''}</span></span>
            <span className="inb-end">{!r.read_by_provider && <span className="chip sm new">{t.inbox.isNew}</span>}<SevChip sev={r.severity} /></span></button></li>)}</ul></div>
        <div className="md-detail">{sel
          ? <div className="card"><button className="btn phone-only" onClick={() => setSp({}, { replace: true })} style={{ marginBottom: 'var(--space-3)' }}><Icon n="arrowLeft" size={18} />{t.inbox.back}</button>
            <div className="head-row"><h2>{subjectOf(sel)}</h2><button className="btn primary" onClick={() => { actions.linkChat(sel.farm_id, a.provider_id, sel.id); nav(`/clinic/chat?with=${sel.farm_id}`) }}><Icon n="chat" size={18} />{t.chat.reply}</button></div><ReportView v={viewOf(s, sel)} s={s} /></div>
          : <div className="card"><EmptyState icon="mail" text={t.inbox.pick} /></div>}</div>
      </div>}
  </>
}
