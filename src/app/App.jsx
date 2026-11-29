import { useState } from 'react'
import { Navigate, Outlet, Route, Routes, useNavigate } from 'react-router-dom'
import { useStore, me, splashSeen, markSplash } from '../lib/data'
import { landing } from '../lib/roles'
import Shell from './Shell'
import Splash from './Splash'
import SignIn from './SignIn'
import Home from '../features/farm/home/Home'
import Cages from '../features/farm/cages/Cages'
import Reports from '../features/farm/reports/Reports'
import Care from '../features/farm/care/Care'
import ProviderDetail from '../features/farm/care/ProviderDetail'
import TempPhase from '../features/clinic/TempPhase'
import GearPanel from '../features/demo/GearPanel'

// Demo guard, not security: signed out goes to sign-in, and a Farm user cannot open Clinic routes and the reverse.
function Guard({ role, onTools }) {
  const a = me(useStore())
  if (!a) return <Navigate to="/signin" replace />
  return a.role !== role ? <Navigate to={landing(a.role)} replace /> : <Shell role={role} onTools={onTools}><Outlet /></Shell>
}
const Landing = () => { const a = me(useStore()); return <Navigate to={landing(a && a.role)} replace /> }
export default function App() {
  const nav = useNavigate(), [splash, setSplash] = useState(splashSeen() ? null : 'first'), [tools, setTools] = useState(false)
  const done = () => { markSplash(); if (splash === 'replay') nav('/signin', { replace: true }); setSplash(null) }
  const openTools = () => setTools(true) // while the splash shows, it carries the gear and sign-in does not render a second one
  return <>
    {splash && <Splash done={done} onTools={openTools} />}
    <Routes>
      <Route path="/signin" element={<SignIn onTools={splash ? null : openTools} />} />
      <Route path="farm" element={<Guard role="farm" onTools={openTools} />}>
        <Route index element={<Navigate to="/farm/home" replace />} />
        <Route path="home" element={<Home />} /><Route path="cages" element={<Cages />} /><Route path="reports" element={<Reports />} /><Route path="care" element={<Care />} /><Route path="care/:providerId" element={<ProviderDetail />} />
        <Route path="*" element={<Navigate to="/farm/home" replace />} />
      </Route>
      <Route path="clinic" element={<Guard role="clinic" onTools={openTools} />}>
        <Route index element={<Navigate to="/clinic/reports" replace />} />
        {['clients', 'inventory', 'reports', 'profile', 'chat'].map((p) => <Route key={p} path={p} element={<TempPhase tab={p} />} />)}
        <Route path="*" element={<Navigate to="/clinic/reports" replace />} />
      </Route>
      <Route path="*" element={<Landing />} />
    </Routes>
    {tools && <GearPanel onClose={() => setTools(false)} onSplash={() => setSplash('replay')} />}
  </>
}
