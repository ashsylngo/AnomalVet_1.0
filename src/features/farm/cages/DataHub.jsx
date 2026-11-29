import { useState } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, ReferenceLine, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { t } from '../../../strings/en'
import { hubSeries } from '../../../lib/data'
import { fmtDM } from '../../../lib/time'

// Data hub: daily average activity and feeding duration per day, for 7 or 30 days.
export default function DataHub({ s, cage, now }) {
  const [r, setR] = useState(7), data = hubSeries(s, cage.id, r, now, fmtDM), iv = r === 7 ? 0 : 4
  return <div className="card">
    <div className="flex" style={{ justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}><h2 style={{ margin: 0 }}>{t.hub.title}</h2>
      <div className="seg" role="group" aria-label={t.hub.range}>{[7, 30].map((n) => <button key={n} className={`seg-b ${r === n ? 'on' : ''}`} aria-pressed={r === n} onClick={() => setR(n)}>{t.hub[`r${n}`]}</button>)}</div></div>
    <h3 className="hub-h">{t.hub.act}</h3>
    <div style={{ height: 200 }} role="img" aria-label={`${t.hub.act}, ${r === 7 ? t.hub.r7 : t.hub.r30}`}><ResponsiveContainer><LineChart data={data} margin={{ left: -16, right: 8 }}>
      <CartesianGrid stroke="#F0CBD8" /><XAxis dataKey="label" interval={iv} tick={{ fontSize: 11 }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11 }} /><Tooltip />
      <ReferenceLine y={s.settings.activity_watch} stroke="#7A5C00" strokeDasharray="4 3" label={{ value: t.cages.watch, fontSize: 11, position: 'insideTopRight' }} />
      <Line type="monotone" dataKey="activity" name={t.hub.avg} stroke="#B82A5A" dot={r === 7} strokeWidth={2} connectNulls isAnimationActive={false} /></LineChart></ResponsiveContainer></div>
    <h3 className="hub-h">{t.hub.feed}</h3>
    <div style={{ height: 200 }} role="img" aria-label={`${t.hub.feed}, ${r === 7 ? t.hub.r7 : t.hub.r30}`}><ResponsiveContainer><BarChart data={data} margin={{ left: -16, right: 8 }}>
      <CartesianGrid stroke="#F0CBD8" /><XAxis dataKey="label" interval={iv} tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Legend />
      <Bar dataKey="morning" name={t.hub.morning} fill="#B82A5A" isAnimationActive={false} /><Bar dataKey="afternoon" name={t.hub.afternoon} fill="#7A5463" isAnimationActive={false} /></BarChart></ResponsiveContainer></div>
  </div>
}
