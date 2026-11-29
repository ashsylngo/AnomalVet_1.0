import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { t } from '../strings/en'
import { useStore, setUi, actions, me } from '../lib/data'
import { TABS } from '../lib/roles'
import { useNow, fmtTime, fmtDate } from '../lib/time'
import { Icon } from '../components/icons'
import { AccountMenu, Avatar, GearButton, Logo, Skeleton, ErrorState } from '../components/ui'
import Bell from '../components/Bell'

const Clock = () => { const now = useNow(); return <div className="clock"><b>{fmtTime(now, true)}</b><small>{fmtDate(now)}</small></div> }
function Gate({ children }) {
  const s = useStore(), loc = useLocation(), [load, setLoad] = useState(false)
  useEffect(() => { if (!s.ui.delay) return; setLoad(true); const i = setTimeout(() => setLoad(false), s.ui.delay * 1000); return () => clearTimeout(i) }, [loc.pathname]) // eslint-disable-line
  if (s.ui.error) return <ErrorState retry={() => setUi({ error: false })} />
  return load ? <Skeleton /> : children
}
// Phone: bottom bar. Tablet (768 to 1023 px): icon rail. Laptop (1024 px and up): full sidebar. One nav, restyled by CSS media queries.
export default function Shell({ role, onTools, children }) {
  const a = me(useStore())
  return <div className="shell">
    <aside className="side">
      <div className="logobox side-logo"><Logo kind="mark" /></div>
      <nav aria-label={t.nav.main}>{TABS[role].map(([p, i]) => <NavLink key={p} to={`/${role}/${p}`} className={({ isActive }) => 'tab' + (isActive ? ' active' : '')}><Icon n={i} /><span>{t.nav[role][p]}</span></NavLink>)}</nav>
      <GearButton className="side-gear" onClick={onTools} />
    </aside>
    <header className="top">
      <div className="topl"><div className="logobox phone-only"><Logo kind="mark" /></div><Avatar src={a.logo} name={a.org_name} size={40} /><b className="topname">{a.org_name}</b></div>
      <div className="topr"><Clock />{role === 'farm' && <Bell role="farm" />}<AccountMenu account={a} onSignOut={actions.signOut} /></div>
    </header>
    <main><div className="page"><Gate>{children}</Gate></div></main>
    <GearButton className="gear-float" onClick={onTools} />
  </div>
}
