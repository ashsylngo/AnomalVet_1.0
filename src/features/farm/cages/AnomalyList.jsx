import { t } from '../../../strings/en'
import { fmtTime, dayWord, agoText } from '../../../lib/time'
import { Photo, SnapChip, EmptyState } from '../../../components/ui'

// Auto Detected Anomalies for one cage. Labels are bold. Every item carries the product safety line.
export default function AnomalyList({ s, cage, v, now, onPrepare }) {
  const eat = s.feeding_sessions.filter((x) => x.cage_id === cage.id && x.ended_at && Date.parse(x.ended_at) <= now).slice(-2).reverse()
  return <div className="card"><h2>{t.cages.anoms}</h2>
    {v.open.length === 0 ? <EmptyState icon="check" text={t.cages.none} /> : <ul className="list">{v.open.map((a) => {
      const k = s.anomaly_catalog.find((x) => x.id === a.kind), at = Date.parse(a.detected_at), pig = a.pig_id && s.pigs.find((p) => p.id === a.pig_id)
      return <li className="li block anom" key={a.id}>
        {a.snapshot && <figure className="camfig thumb"><Photo src={a.snapshot} alt={t.cam.altAnom(k.label, cage.name)} /><figcaption><SnapChip at={at} now={now} /></figcaption></figure>}
        <div className="anom-body">
          <b>{k.label}</b>
          <span>{a.kind === 'other' ? a.note : k.description}</span>
          <span className="cap">{t.anom.detected} {fmtTime(at)} · {agoText((now - at) / 1000)}{pig ? ` · ${pig.tag}` : ''} · {a.confidence_pct}% {t.cages.conf}</span>
          {a.kind === 'no_eating' && <span className="cap"><b>{t.anom.eat}:</b> {eat.length ? eat.map((x) => `${dayWord(Date.parse(x.started_at), now)} ${fmtTime(Date.parse(x.started_at))} ${t.anom.to} ${fmtTime(Date.parse(x.ended_at))}`).join(' · ') : t.home.feedNone}</span>}
          <span className="cap flag">{t.flag}</span>
          <span><button className="btn primary" onClick={() => onPrepare(a)}>{t.home.prep}</button></span>
        </div></li> })}</ul>}
  </div>
}
