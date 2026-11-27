import { useState } from 'react'
import { Navigate, Outlet, Route, Routes, useNavigate } from 'react-router-dom'
import { useStore, splashSeen, markSplash } from '../lib/data'
import { landing } from '../lib/roles'
import Shell from './Shell'
import Splash from './Splash'
import RoleChooser from './RoleChooser'
import Home from '../features/farm/home/Home'
import Cages from '../features/farm/cages/Cages'
import Reports from '../features/farm/reports/Reports'
import Care from '../features/farm/care/Care'
import TempPhase from '../features/clinic/TempPhase'
import DemoDrawer from '../features/demo/DemoDrawer'

// Demo guard, not security: a Farm user cannot open Clinic routes and the reverse.
function Guard({ role, onTools }) {
  const s = useStore()
  return s.role !== role ? <Navigate to={landing(s.role)} replace /> : <Shell role={role} onTools={onTools}><Outlet /></Shell>
}
const Landing = () => <Navigate to={landing(useStore().role)} replace />
export default function App() {
  const nav = useNavigate(), [splash, setSplash] = useState(splashSeen() ? null : 'first'), [tools, setTools] = useState(false)
  const done = () => { markSplash(); if (splash === 'replay') nav('/choose', { replace: true }); setSplash(null) }
  const openTools = () => setTools(true)
  return <>
    {splash && <Splash done={done} />}
    <Routes>
      <Route path="/choose" element={<RoleChooser />} />
      <Route path="farm" element={<Guard role="farm" onTools={openTools} />}>
        <Route index element={<Navigate to="/farm/home" replace />} />
        <Route path="home" element={<Home />} /><Route path="cages" element={<Cages />} /><Route path="reports" element={<Reports />} /><Route path="care" element={<Care />} />
        <Route path="*" element={<Navigate to="/farm/home" replace />} />
      </Route>
      <Route path="clinic" element={<Guard role="clinic" onTools={openTools} />}>
        <Route index element={<Navigate to="/clinic/reports" replace />} />
        {['clients', 'inventory', 'reports', 'profile', 'chat'].map((p) => <Route key={p} path={p} element={<TempPhase tab={p} />} />)}
        <Route path="*" element={<Navigate to="/clinic/reports" replace />} />
      </Route>
      <Route path="*" element={<Landing />} />
    </Routes>
    {tools && <DemoDrawer onClose={() => setTools(false)} onSplash={() => setSplash('replay')} />}
  </>
}
