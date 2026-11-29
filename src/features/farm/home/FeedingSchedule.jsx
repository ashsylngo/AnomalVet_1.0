import { useEffect, useState } from 'react'
import { t } from '../../../strings/en'
import { useStore, actions, slotStatus } from '../../../lib/data'
import { useNow, fmtTime } from '../../../lib/time'
import { Icon, CATEGORY_ICON } from '../../../components/icons'

const ICON = { waiting: 'clock', started: 'live', done: 'check', missed: 'eye' }, CLS = { waiting: 'plain', started: 'plain', done: 'normal', missed: 'watch' }
// Feeding schedule card: the raiser types the morning and afternoon times. Today's status per slot comes from what the camera recorded.
export default function FeedingSchedule() {
  const s = useStore(), now = useNow(), fs = s.feeding_schedule
  const [m, setM] = useState(fs.morning_time), [a, setA] = useState(fs.afternoon_time), [note, setNote] = useState('')
  useEffect(() => { setM(fs.morning_time); setA(fs.afternoon_time) }, [fs.morning_time, fs.afternoon_time])
  const save = () => { if (!m || !a || m >= a) { setNote('err'); return } actions.setSchedule(m, a); setNote('saved') }
  const slot = (key, val, set, label) => {
    const st = slotStatus(s, key, now), text = st.state === 'started' ? t.sched.started(fmtTime(st.at)) : st.state === 'done' ? t.sched.done(fmtTime(st.at)) : t.sched[st.state]
    return <div className="sched-slot">
      <div className="field"><label htmlFor={`fs-${key}`}>{label}</label><input id={`fs-${key}`} type="time" value={val} onChange={(e) => { set(e.target.value); setNote('') }} /></div>
      <span className={`chip ${CLS[st.state]}`}><Icon n={ICON[st.state]} size={16} />{text}</span></div>
  }
  return <div className="card">
    <h2 className="ico-h"><Icon n={CATEGORY_ICON.feed} size={22} />{t.sched.title}</h2>
    <div className="sched">{slot('morning', m, setM, t.sched.morningLabel)}{slot('afternoon', a, setA, t.sched.afternoonLabel)}</div>
    <div className="flex"><button className="btn primary" onClick={save}>{t.sched.save}</button>
      {note === 'saved' && <span role="status" className="ico-text"><Icon n="check" size={16} />{t.sched.saved}</span>}
      {note === 'err' && <span role="alert" className="ico-text form-err" style={{ margin: 0 }}><Icon n="alert" size={16} />{t.sched.err}</span>}</div>
    <p className="cap" style={{ margin: 'var(--space-3) 0 0' }}>{t.sched.hint}</p>
  </div>
}
