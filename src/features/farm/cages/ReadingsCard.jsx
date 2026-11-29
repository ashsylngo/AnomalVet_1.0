import { t } from '../../../strings/en'
import { agoText } from '../../../lib/time'
import { StatusBadge, FreshBadge, LastFeeding } from '../../../components/ui'

// Activity and cough readings carry the camera's freshness and age. The last feeding carries its own age.
export default function ReadingsCard({ v, now }) {
  const off = v.fresh.state === 'offline', fresh = <span className="flex"><FreshBadge state={v.fresh.state} /><span className="cap">{agoText(v.fresh.age)}</span></span>
  return <div className="card"><h2>{t.cages.read}</h2>
    <div className="flex"><StatusBadge tier={v.tier} /><span className="cap">{t.statusCap}</span></div>
    {off ? <div className="flex" style={{ marginTop: 'var(--space-3)' }}><FreshBadge state="offline" /><span>{t.noData}</span><span className="cap">{agoText(v.fresh.age)}</span></div>
      : <div className={`reads ${v.fresh.state === 'stale' ? 'dim' : ''}`}>
        <div className="val"><span className="cap">{t.home.act}</span><b>{v.last.activity_index}</b><span className="cap">{t.act[v.label]}</span>{fresh}</div>
        <div className="val"><span className="cap">{t.home.cough}</span><b>{v.cough}</b><span className="cap">{t.cages.coughNote}</span>{fresh}</div>
        <div className="val"><span className="cap">{t.home.feed}</span><LastFeeding f={v.feed} now={now} /></div></div>}
  </div>
}
