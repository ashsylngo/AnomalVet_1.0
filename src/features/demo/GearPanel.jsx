import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../../strings/en'
import { useStore, actions, setUi, me } from '../../lib/data'
import { landing } from '../../lib/roles'
import { useNow, isNight } from '../../lib/time'
import { cageView } from '../../lib/status'
import { prepState } from '../../lib/report'
import { Avatar, Drawer, Modal, StatusBadge, FreshBadge, AvailChip } from '../../components/ui'
import { vetsOf } from '../../lib/care'
import pkg from '../../../package.json'

// The gear panel: the only place demo wording is allowed. Sections follow PLAN.md Section 15 (scenarios built so far).
export default function GearPanel({ onClose, onSplash }) {
  const s = useStore(), now = useNow(), nav = useNavigate(), [id, setId] = useState('c2'), [ask, setAsk] = useState(false), a = me(s), farm = a && a.role === 'farm', clinic = a && a.role === 'clinic', v1 = clinic ? vetsOf(s, a.provider_id)[0] : null, c = s.cages.find((x) => x.id === id)
  const B = ({ fn, children, p, off }) => <button className={`btn ${p ? 'primary' : ''}`} onClick={fn} disabled={off}>{children}</button>
  const has = (kind) => s.anomalies.some((x) => x.cage_id === id && x.kind === kind && x.status === 'open')
  const signIn = (acc) => { actions.signInAs(acc.id); nav(landing(acc.role)); onClose() }
  return <Drawer title={t.gear.title} onClose={onClose}>
    <section className="gsec"><h3>{t.gear.accounts}</h3>
      <p className="cap">{a ? `${t.gear.signedAs} ${a.display_name} (${t.roles[a.role]})` : t.gear.none}</p>
      <div className="gaccts">{s.accounts.map((x) => <button key={x.id} className={`acct-opt ${x.id === s.session ? 'on' : ''}`} onClick={() => signIn(x)}><Avatar src={x.logo} name={x.org_name} size={36} /><span><b>{t.gear.signInAs(x.display_name, t.roles[x.role])}</b><span className="cap">{x.email}</span></span></button>)}</div>
      {a && <B fn={() => { actions.signOut(); nav('/signin'); onClose() }}>{t.gear.signOut}</B>}</section>
    <section className="gsec"><h3>{t.gear.scenarios}</h3>
      {!a && <p className="cap">{t.gear.needFarm}</p>}
      {farm && <>
        <p className="cap" style={{ margin: 0 }}>{t.gear.status}</p>
        <ul className="list">{s.cages.map((x) => { const v = cageView(s, x, now, isNight); return <li className="li" key={x.id}><b>{x.name}</b><StatusBadge tier={v.tier} /><FreshBadge state={v.fresh.state} /></li> })}</ul>
        <div className="field"><label htmlFor="dc">{t.gear.cage}</label><select id="dc" value={id} onChange={(e) => setId(e.target.value)}>{s.cages.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
        <div className="flex">
          <B p fn={() => actions.anomaly(id)}>{t.gear.anomaly}</B>
          <B fn={() => { nav('/farm/reports', { state: prepState(s, id) }); onClose() }}>{t.gear.prep}</B>
          <B fn={() => actions.normal(id)}>{t.gear.normal}</B>
        </div>
        <p className="cap" style={{ margin: 'var(--space-3) 0 var(--space-1)' }}>{t.gear.detect}</p>
        <div className="flex">
          <B off={has('bruise')} fn={() => actions.detect(id, 'bruise')}>{t.gear.bruise}</B>
          <B off={has('wound')} fn={() => actions.detect(id, 'wound')}>{t.gear.wound}</B>
          <B off={(s.scen[id] || {}).cough} fn={() => actions.cough(id)}>{t.gear.cough}</B>
          <B off={has('no_eating')} fn={() => actions.noEating(id)}>{t.gear.noEat}</B>
        </div>
        <p className="cap" style={{ margin: 'var(--space-3) 0 var(--space-1)' }}>{t.gear.feeding}</p>
        <div className="flex"><B fn={() => actions.feedNow()}>{t.gear.feedNow}</B></div>
        <p className="cap" style={{ margin: 'var(--space-3) 0 var(--space-1)' }}>{t.gear.chat}</p>
        <div className="flex"><B fn={() => actions.incomingChat('farm')}>{t.gear.chatIn}</B></div>
        <p className="cap" style={{ margin: 'var(--space-3) 0 var(--space-1)' }}>{t.gear.silent}</p>
        <div className="flex"><B fn={() => actions.silent(id, 'stale')}>{t.gear.stale}</B><B fn={() => actions.silent(id, 'offline')}>{t.gear.offline}</B><B fn={() => actions.restore(id)}>{t.gear.restore}</B></div>
        <div className="flex" style={{ marginTop: 'var(--space-3)' }}><B fn={() => actions.camera(id, !c.camera_ok)}>{c.camera_ok ? t.gear.camLost : t.gear.camRestore}</B></div></>}
      {clinic && <>
        <div className="flex"><B p fn={() => actions.incomingReport()}>{t.gear.incoming}</B><B fn={() => actions.incomingChat('provider')}>{t.gear.chatIn}</B></div>
        {v1 && <><p className="cap" style={{ margin: 'var(--space-3) 0 var(--space-1)' }}>{v1.name}</p>
          <div className="flex"><AvailChip state={v1.availability} shop={v1.shop_name} /><B fn={() => actions.cycleVet()}>{t.gear.vetAvail}</B></div></>}</>}
      <div className="flex" style={{ marginTop: 'var(--space-3)' }}><B fn={() => { actions.signOut(); onClose(); onSplash() }}>{t.gear.splash}</B></div></section>
    <section className="gsec"><h3>{t.gear.states}</h3>
      <div className="field"><label htmlFor="dl">{t.gear.delay}: {s.ui.delay}</label><input id="dl" type="range" min="0" max="5" value={s.ui.delay} onChange={(e) => setUi({ delay: +e.target.value })} /></div>
      <label className="check"><input type="checkbox" checked={s.ui.error} onChange={(e) => setUi({ error: e.target.checked })} />{t.gear.error}</label></section>
    <section className="gsec"><h3>{t.gear.reset}</h3><B fn={() => setAsk(true)}>{t.gear.reset}</B></section>
    <section className="gsec"><h3>{t.gear.about}</h3><p className="cap" style={{ fontSize: 14 }}>{t.gear.aboutText}</p><p className="cap">{t.gear.version} {pkg.version}</p></section>
    {ask && <Modal title={t.gear.reset} onClose={() => setAsk(false)}><p>{t.gear.resetQ}</p><div className="flex"><B p fn={() => { actions.reset(); setAsk(false); onClose() }}>{t.gear.reset}</B><B fn={() => setAsk(false)}>{t.cancel}</B></div></Modal>}
  </Drawer>
}
