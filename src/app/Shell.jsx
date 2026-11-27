import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { t } from '../strings/en'
import { useStore, setUi } from '../lib/data'
import { TABS } from '../lib/roles'
import { useNow, fmtTime, fmtDate } from '../lib/time'
import { Banner, Icon, Logo, Spinner, ErrorState } from '../components/ui'

const Clock = () => { const now = useNow(); return <div className="clock"><b>{fmtTime(now, true)}</b><small>{fmtDate(now)}</small></div> }
function Gate({ children }) {
  const s = useStore(), loc = useLocation(), [load, setLoad] = useState(false)
  useEffect(() => { if (!s.ui.delay) return; setLoad(true); const i = setTimeout(() => setLoad(false), s.ui.delay * 1000); return () => clearTimeout(i) }, [loc.pathname]) // eslint-disable-line
  if (s.ui.error) return <ErrorState retry={() => setUi({ error: false })} />
  return load ? <Spinner /> : children
}
// Phone: bottom bar. Tablet (768 to 1023 px): icon rail. Laptop (1024 px and up): full sidebar. One nav, restyled by CSS media queries.
export default function Shell({ role, onTools, children }) {
  const demo = import.meta.env.VITE_DEMO_TOOLS !== 'false'
  const DemoBtn = ({ c }) => demo ? <button className={`btn demobtn ${c}`} onClick={onTools} aria-label={t.demoTools}><Icon n="tools" size={18} /><span>{t.demoTools}</span></button> : null
  return <div className="shell">
    <aside className="side">
      <div className="logobox side-logo"><Logo kind="mark" /></div>
      <nav aria-label={t.nav.main}>{TABS[role].map(([p, i]) => <NavLink key={p} to={`/${role}/${p}`} className={({ isActive }) => 'tab' + (isActive ? ' active' : '')}><Icon n={i} /><span>{t.nav[role][p]}</span></NavLink>)}</nav>
      <DemoBtn c="side-demo" />
    </aside>
    <header className="top">
      <div className="topl"><div className="logobox phone-only"><Logo kind="mark" /></div><b className="topname">{role === 'farm' ? t.farm : t.clinicName}</b></div>
      <div className="topr"><Link to="/choose" className="rolechip" aria-label={t.roleChip(t.roles[role])}><Icon n="swap" size={16} />{t.roles[role]}</Link><Clock /></div>
      <div className="topd"><DemoBtn c="" /></div>
    </header>
    <Banner />
    <main><div className="page"><Gate>{children}</Gate></div></main>
  </div>
}
