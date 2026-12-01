import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { t } from '../../../strings/en'
import { Icon } from '../../../components/icons'
import Composer from './Composer'
import { SentReports, ReportDetail } from './SentReports'

// Reports: New report opens the composer, below it the Sent reports list. A row opens the full report with its delivery status.
// The composer opens prefilled when a screen navigates here with router state { compose } (Prepare report, Send report). State { view } reopens a sent report (Back from its chat).
export default function Reports() {
  const loc = useLocation(), open = () => (loc.state && loc.state.compose ? { m: 'compose', pre: loc.state.compose, k: loc.key } : loc.state && loc.state.view ? { m: 'view', id: loc.state.view } : { m: 'list' })
  const [mode, setMode] = useState(open), [seen, setSeen] = useState(loc.key)
  if (seen !== loc.key) { setSeen(loc.key); setMode(open()) } // a new visit (tab tap, Prepare report, Send report) starts from its own state
  if (mode.m === 'compose') return <Composer key={mode.k} pre={mode.pre} onSent={(id) => setMode({ m: 'view', id, fresh: true })} onCancel={() => setMode({ m: 'list' })} />
  if (mode.m === 'view') return <ReportDetail id={mode.id} fresh={mode.fresh} onBack={() => setMode({ m: 'list' })} onNew={() => setMode({ m: 'compose', pre: {}, k: Date.now() })} />
  return <>
    <div className="flex" style={{ justifyContent: 'space-between' }}><h1>{t.report.title}</h1><button className="btn primary" onClick={() => setMode({ m: 'compose', pre: {}, k: Date.now() })}><Icon n="mail" size={18} />{t.report.new}</button></div>
    <SentReports onOpen={(id) => setMode({ m: 'view', id })} />
  </>
}
