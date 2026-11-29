import { LineChart, Line, XAxis, YAxis, ReferenceLine, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts'
import { t } from '../../../strings/en'
import { fmtTime } from '../../../lib/time'

// 24-hour activity trend with the Watch and Alert threshold lines, read from settings.
export default function TrendCard({ s, id }) {
  const data = s.camera_readings[id].map((r) => ({ label: fmtTime(Date.parse(r.recorded_at)), activity: r.activity_index }))
  return <div className="card"><h2>{t.cages.trend}</h2>
    <div style={{ height: 240 }} role="img" aria-label={t.cages.trend}><ResponsiveContainer><LineChart data={[...data]} margin={{ left: -16, right: 8 }}>
      <CartesianGrid stroke="#F0CBD8" /><XAxis dataKey="label" interval={23} tick={{ fontSize: 11 }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11 }} /><Tooltip />
      <ReferenceLine y={s.settings.activity_watch} stroke="#7A5C00" strokeDasharray="4 3" label={{ value: t.cages.watch, fontSize: 11, position: 'insideTopRight' }} />
      <ReferenceLine y={s.settings.activity_alert} stroke="#B3261E" strokeDasharray="4 3" label={{ value: t.cages.alert, fontSize: 11, position: 'insideBottomRight' }} />
      <Line type="monotone" dataKey="activity" stroke="#B82A5A" dot={false} strokeWidth={2} isAnimationActive={false} /></LineChart></ResponsiveContainer></div></div>
}
