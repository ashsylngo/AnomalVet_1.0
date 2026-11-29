import { useNavigate, useSearchParams } from 'react-router-dom'
import { t } from '../../../strings/en'
import { useStore } from '../../../lib/data'
import { useNow, isNight } from '../../../lib/time'
import { cageView } from '../../../lib/status'
import { prepState } from '../../../lib/report'
import { CameraPanel } from '../../../components/ui'
import ReadingsCard from './ReadingsCard'
import AnomalyList from './AnomalyList'
import TrendCard from './TrendCard'
import FeedingLog from './FeedingLog'
import DataHub from './DataHub'

export default function Cages() {
  const s = useStore(), now = useNow(), nav = useNavigate(), [sp, setSp] = useSearchParams()
  const id = s.cages.some((c) => c.id === sp.get('cage')) ? sp.get('cage') : s.cages[0].id
  const c = s.cages.find((x) => x.id === id), v = cageView(s, c, now, isNight)
  return <>
    <div className="field" style={{ maxWidth: 320 }}><label htmlFor="cs">{t.cages.pick}</label>
      <select id="cs" value={id} onChange={(e) => setSp({ cage: e.target.value })}>{s.cages.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
    <div className="cols">
      <div className="stack"><CameraPanel cage={c.name} c={c} now={now} /><TrendCard s={s} id={id} /><DataHub s={s} cage={c} now={now} /></div>
      <div className="stack"><ReadingsCard v={v} now={now} /><AnomalyList s={s} cage={c} v={v} now={now} onPrepare={(a) => nav('/farm/reports', { state: prepState(s, id, a.id) })} /><FeedingLog s={s} cage={c} now={now} /></div>
    </div>
  </>
}
