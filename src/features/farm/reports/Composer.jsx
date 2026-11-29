import { useRef, useState } from 'react'
import { t } from '../../../strings/en'
import { useStore, actions } from '../../../lib/data'
import { useNow, isNight, fmtDT, fmtTime, dayWord } from '../../../lib/time'
import { cageView } from '../../../lib/status'
import { compose, tpl, subjectOf, reportItem, suggestSeverity } from '../../../lib/report'
import { Icon } from '../../../components/icons'
import { Modal } from '../../../components/ui'
import ToPicker from './ToPicker'
import Attach from './Attach'
import ReportView from './ReportView'

// Email-style report composer. pre (from Prepare report or a provider): { cage, subject, include, anomalyIds, to }.
// The app suggests the severity and the raiser can change it. Nothing is sent until the raiser confirms.
export default function Composer({ pre = {}, onSent, onCancel }) {
  const s = useStore(), now = useNow(), [openedAt] = useState(Date.now), cage = pre.cage || null, pv = useRef(null)
  const cands = s.anomalies.filter((a) => a.status === 'open' && (!cage || a.cage_id === cage))
  const [f, setF] = useState(() => ({ to: pre.to || [], subject: pre.subject || '', other: '', sev: null, msg: cage ? compose(tpl(s, 'opener'), { CAGE: s.cages.find((c) => c.id === cage).name }) : '', include: !!pre.include, picks: pre.anomalyIds || [], files: [] }))
  const [show, setShow] = useState(false), [ask, setAsk] = useState(false), set = (p) => setF((x) => ({ ...x, ...p }))
  const items = f.include ? cands.filter((a) => f.picks.includes(a.id)).map((a) => reportItem(s, a, true)) : []
  const cageIds = [...new Set([cage, ...items.map((i) => i.cage_id)].filter(Boolean))]
  const tiers = cageIds.map((id) => cageView(s, s.cages.find((c) => c.id === id), now, isNight).tier)
  const suggested = suggestSeverity(tiers, items), sev = f.sev || suggested
  const subject = f.subject === 'others' ? f.other.trim() : f.subject ? t.composer.subjects[f.subject] : ''
  const err = {}
  if (!f.to.length) err.to = t.composer.errTo
  if (!f.subject) err.subject = t.composer.errSubject; else if (f.subject === 'others' && !f.other.trim()) err.other = t.composer.errOther
  if (!f.msg.trim() && !items.length) err.msg = t.composer.errBody
  const view = { to: f.to.map((id) => s.providers.find((p) => p.id === id)).filter(Boolean), subject, severity: sev, from: `${s.farm.raiser_name}, ${s.farm.name}`, at: openedAt, body: f.msg.trim(), anomalies: items, attachments: f.files }
  const trySend = () => { if (Object.keys(err).length) { setShow(true); setTimeout(() => document.querySelector('.form-err')?.scrollIntoView({ block: 'center' }), 0); return } setAsk(true) }
  const doSend = () => {
    const ids = [...new Set(items.map((i) => i.cage_id))]
    setAsk(false)
    onSent(actions.sendReport({ to: f.to, subject_type: f.subject, subject_text: f.subject === 'others' ? f.other.trim() : '', severity: sev, body: f.msg.trim(), cage_id: cage || (ids.length === 1 ? ids[0] : null), anomalies: items, attachments: f.files.map(({ name, type, size }) => ({ name, type, size })) }))
  }
  const sevLabel = (k) => t.report[k]
  return <>
    <div><button className="btn" onClick={onCancel}><Icon n="arrowLeft" size={18} />{t.report.back}</button></div>
    <h1>{t.composer.title}</h1>
    <div className="compose">
      <div className="card">
        <ToPicker s={s} value={f.to} onChange={(to) => set({ to })} error={show && err.to} />
        <div className="field"><label htmlFor="rs">{t.report.subject}</label>
          <select id="rs" value={f.subject} onChange={(e) => set({ subject: e.target.value })}><option value="">{t.composer.subjectPick}</option>{Object.entries(t.composer.subjects).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          {show && err.subject && <p className="form-err" role="alert">{err.subject}</p>}</div>
        {f.subject === 'others' && <div className="field"><label htmlFor="ro">{t.composer.other}</label><input id="ro" type="text" maxLength={120} value={f.other} onChange={(e) => set({ other: e.target.value })} placeholder={t.composer.otherHint} />
          {show && err.other && <p className="form-err" role="alert">{err.other}</p>}</div>}
        <fieldset className="field"><legend>{t.report.sev}</legend>
          <div className="flex">{['routine', 'urgent'].map((k) => <label className="check" key={k}><input type="radio" name="sev" checked={sev === k} onChange={() => set({ sev: k })} />{sevLabel(k)}</label>)}</div>
          <span className="cap">{t.composer.sevSug(sevLabel(suggested))}</span></fieldset>
        <dl className="kv"><dt>{t.report.from}</dt><dd>{view.from}</dd><dt>{t.report.date}</dt><dd>{fmtDT(openedAt)}</dd></dl>
        <div className="field"><label htmlFor="rm">{t.composer.message}</label>
          <textarea id="rm" rows={6} maxLength={2000} value={f.msg} onChange={(e) => set({ msg: e.target.value })} placeholder={t.composer.messageHint} />
          <span className="cap">{t.composer.count(f.msg.length)}</span>{show && err.msg && <p className="form-err" role="alert">{err.msg}</p>}</div>
        <Attach files={f.files} onChange={(files) => set({ files })} />
        <div className="field"><label className="check"><input type="checkbox" checked={f.include} onChange={(e) => set({ include: e.target.checked, picks: e.target.checked ? cands.map((a) => a.id) : f.picks })} />{t.composer.include}</label>
          {f.include && <div><span className="cap">{cage ? t.composer.includeFor(s.cages.find((c) => c.id === cage).name) : t.composer.includeAll}</span>
            {cands.length === 0 ? <p className="cap" style={{ margin: 0 }}>{t.cages.none}</p> : <ul className="list" style={{ marginTop: 'var(--space-2)' }}>{cands.map((a) => { const k = s.anomaly_catalog.find((x) => x.id === a.kind), c = s.cages.find((x) => x.id === a.cage_id), pig = a.pig_id && s.pigs.find((p) => p.id === a.pig_id), at = Date.parse(a.detected_at)
              return <li key={a.id}><label className="pick"><input type="checkbox" checked={f.picks.includes(a.id)} onChange={(e) => set({ picks: e.target.checked ? [...f.picks, a.id] : f.picks.filter((x) => x !== a.id) })} /><span className="pick-body"><b>{k.label}</b><span className="cap">{c.name}{pig ? ` · ${pig.tag}` : ''} · {dayWord(at, now)}, {fmtTime(at)} · {a.confidence_pct}% {t.cages.conf}</span></span></label></li> })}</ul>}</div>}</div>
        <div className="flex"><button className="btn only-stacked" onClick={() => { pv.current?.scrollIntoView({ block: 'start' }); pv.current?.focus() }}>{t.composer.previewBtn}</button><button className="btn primary" onClick={trySend}><Icon n="send" size={18} />{t.composer.send}</button></div>
      </div>
      <div className="card" ref={pv} tabIndex={-1}><h2>{t.composer.preview}</h2><p className="cap" style={{ marginTop: 0 }}>{t.composer.previewHint}</p><ReportView v={view} s={s} /></div>
    </div>
    {ask && <Modal title={t.composer.confirmTitle} onClose={() => setAsk(false)}>
      <p style={{ marginTop: 0 }}><b>{t.composer.confirmTo}:</b> {view.to.map((p) => p.name).join(', ')}<br /><b>{t.report.subject}:</b> {subject}<br /><b>{t.report.sev}:</b> {sevLabel(sev)}</p>
      <ReportView v={view} s={s} />
      <div className="flex" style={{ marginTop: 'var(--space-3)' }}><button className="btn primary" onClick={doSend}>{t.composer.confirm}</button><button className="btn" onClick={() => setAsk(false)}>{t.cancel}</button></div></Modal>}
  </>
}
