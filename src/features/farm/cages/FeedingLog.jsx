import { t } from '../../../strings/en'
import { fmtTime, dayWord } from '../../../lib/time'
import { Icon, CATEGORY_ICON } from '../../../components/icons'
import { EmptyState } from '../../../components/ui'

// Recent feeding sessions for the cage. Start and end come from the camera, so each row says so.
export default function FeedingLog({ s, cage, now }) {
  const rows = s.feeding_sessions.filter((x) => x.cage_id === cage.id && Date.parse(x.started_at) <= now).slice(-8).reverse()
  return <div className="card"><h2>{t.feedLog.title}</h2>
    {rows.length === 0 ? <EmptyState icon={CATEGORY_ICON.feed} text={t.feedLog.empty} /> : <ul className="list">{rows.map((x) => {
      const st = Date.parse(x.started_at), en = x.ended_at ? Date.parse(x.ended_at) : null
      return <li className="li block" key={x.id}><b>{dayWord(st, now)} · {t.feedLog.slot[x.slot]}</b><br />
        <span className="cap">{t.feedLog.started} {fmtTime(st)} · {en ? `${t.feedLog.ended} ${fmtTime(en)} · ${t.feedLog.min(Math.max(1, Math.round((en - st) / 6e4)))}` : t.feedLog.busy}</span><br />
        <span className="chip plain" style={{ marginTop: 'var(--space-1)' }}><Icon n="camera" size={14} />{t.feedLog.by}</span></li> })}</ul>}
  </div>
}
