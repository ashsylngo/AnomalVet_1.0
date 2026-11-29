import { useSyncExternalStore } from 'react'
import { hrOf, isNight, fmtTime } from '../time'
import { t } from '../../strings/en'
import { MIN, HR, DAY, SLOTS, iso, hm, dayStart, advance, sortSessions, snapshotAt } from './feeding'
import { compose, readingsText } from '../report'
import { cageView, coughLastHour } from '../status'

const KEY = 'anomalvet.demo.v2', OLD_KEY = 'anomalvet.demo.v1', BUCKET = 10 * MIN
const prng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const rnd = prng(Date.now())
const SIGNS = [['not_eating', 'Not eating'], ['low_activity', 'Low activity'], ['isolated', 'Isolated from the group'], ['huddling', 'Huddling'], ['coughing', 'Coughing'], ['limping', 'Limping'], ['skin', 'Skin redness or spots'], ['droppings', 'Unusual droppings'], ['other', 'Other']]
const CATALOG = [['bruise', 'Bruise (pasa)', 'Violet marks with a dark spot.'], ['wound', 'Wound (sugat)', 'Visible break or mark on the skin.'], ['inactive', 'Inactive', 'Barely moves.'], ['no_eating', 'No eating for 24 hrs', 'No feeding recorded for 24 hours. Shows the last recorded eat times.'], ['coughing', 'Coughing pattern', 'Repeated coughing sounds (from audio).'], ['other', 'Other', 'Free text note.']]
const TEMPLATE = 'ANOMALVET REPORT ({SEVERITY}) from {FARM}. Cage: {CAGE}. Pig: {PIG}. Observed signs: {SIGNS}. Details: {DETAILS}. Latest camera readings: {READINGS}. Created: {CREATED_AT}. This report is not a diagnosis.'

// Camera signals only: activity index (movement) and cough events (audio) per 10 minutes. Higher activity by day, lower at night.
const curve = (ts, r) => {
  const h = hrOf(ts), d = !isNight(ts)
  return { activity_index: Math.round(d ? 62 + 10 * Math.sin(((h - 6) / 13) * 3.1416) + (r() - 0.5) * 8 : 32 + (r() - 0.5) * 6), cough_count: r() < 0.08 ? 1 : 0 }
}

export function build(now, sched) {
  const r = prng(20261026), rf = prng(20261127)
  const settings = { activity_watch: 35, activity_alert: 20, activity_high: 75, night_factor: 0.6, feed_gap_watch_h: 12, feed_gap_alert_h: 24, cough_watch_per_h: 6, cough_alert_per_h: 15, feed_grace_min: 30, stale_multiplier: 3, heartbeat_limit_s: 600, is_confirmed: false }
  const cages = [1, 2, 3].map((i) => ({ id: 'c' + i, name: 'C' + i, pig_capacity: 10, expected_interval_s: 60, last_seen: iso(now - i * 8000), camera_ok: true, snapshot: `cage-c${i}.jpg`, snapshot_at: null, since: i === 2 ? now - 30 * MIN : null, followup: false, silent: null }))
  const pigs = []
  cages.forEach((c, ci) => { for (let k = 1; k <= 10; k++) { const age = 8 + Math.floor(r() * 17); pigs.push({ id: `${c.id}-p${k}`, cage_id: c.id, tag: `PIG-C${ci + 1}-${String(k).padStart(2, '0')}`, sex: r() < 0.5 ? 'F' : 'M', age_weeks: age, weight_kg: Math.round(20 + (age - 8) * 4.2 + r() * 6) }) } })
  const camera_readings = {}
  cages.forEach((c, ci) => {
    camera_readings[c.id] = []
    for (let n = 143; n >= 0; n--) {
      const ts = now - n * BUCKET, p = curve(ts, r)
      if ((ci === 0 && n >= 52 && n <= 57) || (ci === 2 && n >= 88 && n <= 93)) p.activity_index = Math.max(8, p.activity_index - 35)
      camera_readings[c.id].push({ id: `${c.id}-${n}`, cage_id: c.id, recorded_at: iso(ts), ...p })
    }
  })
  const feeding_schedule = { farm_id: 'f1', morning_time: sched ? sched.morning_time : '07:00', afternoon_time: sched ? sched.afternoon_time : '16:00' }
  const today = dayStart(now) // start of today in Manila, as UTC ms
  const feeding_sessions = [], plan = []
  // Each session is a plan entry first: it becomes a record once its start has passed and is closed once its end has passed.
  cages.forEach((c) => { for (let d = 29; d >= 0; d--) [['morning', feeding_schedule.morning_time], ['afternoon', feeding_schedule.afternoon_time]].forEach(([slot, tm]) => {
    const sc = today - d * DAY + hm(tm), st = sc + (2 + Math.floor(rf() * 8)) * MIN, en = st + (18 + Math.floor(rf() * 15)) * MIN
    if (sc <= now) plan.push({ id: `${c.id}-${d}-${slot}`, cage_id: c.id, slot, sched: sc, st, en })
  }) })
  const open = plan.filter((p) => !advance({ feeding_sessions }, p, now))
  sortSessions({ feeding_sessions })
  cages.forEach((c) => { c.snapshot_at = snapshotAt({ feeding_sessions }, c.id, now) })
  const fired = new Set(), missed = new Set()
  SLOTS.forEach((sl) => { const sc = today + hm(feeding_schedule[sl + '_time']); if (sc <= now) fired.add(today + sl); if (sc + settings.feed_grace_min * MIN <= now) missed.add(today + sl) })
  const A = (id, c, pk, kind, conf, ago, status, note, snap) => ({ id, cage_id: c, pig_id: pk ? `${c}-p${pk}` : null, detected_at: iso(now - ago), kind, confidence_pct: conf, status, note, snapshot: snap || null })
  const anomalies = [
    A('a1', 'c2', 4, 'inactive', 72, 25 * MIN, 'open', 'Activity below the usual range for this time of day.'),
    A('a2', 'c1', null, 'inactive', 78, 9 * HR, 'resolved', 'Short drop in activity.'),
    A('a3', 'c3', 7, 'other', 66, 15 * HR, 'reported', 'Pig standing apart from the group.'),
    A('a4', 'c1', 2, 'coughing', 58, 48 * HR, 'reported', 'Repeated coughing sounds noted.'),
    A('a5', 'c2', 9, 'wound', 83, 96 * HR, 'resolved', 'Visible mark on the skin noted.', 'anomaly-wound.jpg'),
    A('a6', 'c3', 5, 'bruise', 61, 144 * HR, 'resolved', 'Violet marks noted.', 'anomaly-bruise.jpg'),
  ]
  const farm = { id: 'f1', name: 'Riverbend Piggery', raiser_name: 'Juan Dela Cruz' }
  // Two accounts only. Emails are shown in the gear. The sign-in form accepts either email with any non-empty password.
  const accounts = [
    { id: 'acc-farm', role: 'farm', email: 'raiser@riverbend.example', display_name: 'Juan Dela Cruz', menu_name: 'Juan Dela Cruz', org_name: 'Riverbend Piggery', farm_id: 'f1', logo: 'farm-riverbend.svg' },
    { id: 'acc-clinic', role: 'clinic', email: 'clinic@greenleaf.example', display_name: 'Greenleaf Agrivet & Vet Clinic', menu_name: 'Clinic account', org_name: 'Greenleaf Agrivet & Vet Clinic', provider_id: 'p1', logo: 'p1-greenleaf.svg' },
  ]
  const R = (id, ago, c, pk, sev, sg, details) => {
    const t = now - ago, arr = camera_readings[c], rd = arr[Math.max(0, arr.length - 1 - Math.floor(ago / BUCKET))]
    const pig = pk ? pigs.find((p) => p.id === `${c}-p${pk}`).tag : 'Whole cage'
    const body = compose(TEMPLATE, { FARM: farm.name, CAGE: c.toUpperCase(), PIG: pig, SEVERITY: sev === 'urgent' ? 'Urgent' : 'Routine', SIGNS: sg.map((x) => SIGNS.find((s) => s[0] === x)[1]).join(', '), DETAILS: details, READINGS: readingsText({ activity: rd.activity_index, cough: coughLastHour(arr, Date.parse(rd.recorded_at)), feedEnded: null }, 30), CREATED_AT: new Date(t).toISOString() })
    return { id, created_at: iso(t), sent_at: iso(t + 3000), sent_by: farm.raiser_name, cage_id: c, pig_id: pk ? `${c}-p${pk}` : null, severity: sev, sign_ids: sg, details, vet_id: 'v1', attach_snapshot: false, body, status: 'delivered' }
  }
  const reports = [R('r1', 20 * HR, 'c3', 7, 'routine', ['not_eating'], 'Ate less than usual at the morning feed'), R('r2', 46 * HR, 'c1', 2, 'urgent', ['coughing'], 'Coughing since the morning, keeps apart from others'), R('r3', 94 * HR, 'c2', 9, 'urgent', ['limping'], 'Walks unevenly, slow to stand'), R('r4', 142 * HR, 'c3', null, 'routine', ['huddling'], 'Group huddled together in the corner')]
  // Daily summaries: 29 earlier days per cage (today's average is taken from the last 24 hours of readings). Small dips match the earlier detections.
  const rs = prng(20261128), daily_summaries = []
  cages.forEach((c, ci) => { for (let d = 29; d >= 1; d--) {
    let avg = 51 + (rs() - 0.5) * 5, cough = Math.round(11 + (rs() - 0.5) * 8)
    if (ci === 2 && d === 6) avg -= 6
    if (ci === 1 && d === 4) avg -= 5
    if (ci === 0 && d === 2) cough += 12
    daily_summaries.push({ id: `${c.id}-d${d}`, cage_id: c.id, day: iso(today - d * DAY), avg_activity: Math.round(avg), cough_total: cough })
  } })
  const notifications = [['n1', 'afternoon', 40], ['n2', 'morning', 36]].map(([id, sl, m]) => ({ id, role: 'farm', kind: 'feeding_done', text: t.notif.feedDone(t.feedLog.slot[sl], 3), created_at: iso(today - DAY + hm(feeding_schedule[sl + '_time']) + m * MIN), read: true }))
  return {
    accounts, session: null, farm, settings, cages, pigs, camera_readings, feeding_schedule, feeding_sessions, daily_summaries, plan: open, fired, missed, stash: {}, notifications, anomaly_catalog: CATALOG.map(([id, label, description]) => ({ id, label, description })), anomalies, reports, signs: SIGNS.map(([id, label]) => ({ id, label })), template: TEMPLATE,
    // 1.1 content, kept for Care & Supplies and the Reports form until Phase 3 replaces it with providers
    vets: [{ id: 'v1', name: 'Dr. Elena Reyes', clinic_name: 'Greenleaf Agrivet & Vet Clinic', address: '12 Orchid Street, Barangay Riverside, Riverside City', phone: '0900 000 0000', email: 'hello@greenleaf.example', hours: 'Mon to Sat, 8:00 AM to 5:00 PM', services: 'Farm animal check-ups, herd health visits, consultation by message, feed and supply counter', is_placeholder: true }],
    stores: [{ id: 's1', name: 'Harvest Feed & Supply', address: '48 Harvest Lane, Barangay Lakeview, Riverside City', phone: '0900 000 0001', email: 'hello@harvestfeed.example', hours: 'Mon to Sat, 7:00 AM to 6:00 PM', carries: 'Starter and grower feed, vitamin and mineral supplements, gloves, disinfectant, farm supplies', is_placeholder: true }],
    scen: {}, ui: { delay: 0, error: false },
  }
}

let S
const subs = new Set()
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ session: S.session, reports: S.reports, anomalies: S.anomalies, feeding_schedule: S.feeding_schedule, notifications: S.notifications })) } catch { /* storage blocked: keep running */ } }
function init() {
  try { localStorage.removeItem(OLD_KEY) } catch { /* ignore */ }
  const p = load(), ok = (x) => typeof x === 'string' && /^\d\d:\d\d$/.test(x), fs = p && p.feeding_schedule
  S = build(Date.now(), fs && ok(fs.morning_time) && ok(fs.afternoon_time) ? fs : null)
  if (p && Array.isArray(p.reports) && Array.isArray(p.anomalies)) {
    S.reports = p.reports; S.anomalies = p.anomalies.filter((a) => !(a.auto && a.status === 'open')) // detections made by a scenario do not outlive the page
    if (S.accounts.some((a) => a.id === p.session)) S.session = p.session
    if (Array.isArray(p.notifications)) S.notifications = p.notifications
  }
}
function emit() { S = { ...S }; save(); subs.forEach((f) => f()) }
init()

let nid = 0, uid = 100
const cg = (id) => S.cages.find((c) => c.id === id)
const lbl = (k) => S.anomaly_catalog.find((x) => x.id === k).label
const notify = (kind, text) => { S.notifications.unshift({ id: `n${Date.now()}-${++nid}`, role: 'farm', kind, text, created_at: iso(Date.now()), read: false }); if (S.notifications.length > 50) S.notifications.length = 50 }
// A detection made by the simulated camera. One open detection of a kind per cage; a notification goes to the raiser.
function raise(cageId, kind, conf, note, snap, pigN) {
  if (S.anomalies.some((a) => a.cage_id === cageId && a.kind === kind && a.status === 'open')) return false
  const pig = pigN != null ? S.pigs.filter((p) => p.cage_id === cageId)[pigN] : null
  S.anomalies.unshift({ id: 'a' + ++uid, cage_id: cageId, pig_id: pig ? pig.id : null, detected_at: iso(Date.now()), kind, confidence_pct: conf, status: 'open', note, snapshot: snap || null, auto: true })
  notify('anomaly', t.notif.anomaly(lbl(kind), cg(cageId).name))
  return true
}
// The schedule time has come (or the scenario compresses time): notify, then plan one session per cage that the camera can see.
function fire(slot, now, fast) {
  const day = dayStart(now), base = fast ? now : day + hm(S.feeding_schedule[slot + '_time'])
  S.fired.add(day + slot)
  notify('feeding_time', t.notif.feedTime(t.feedLog.slot[slot], fmtTime(base)))
  S.cages.forEach((c, i) => {
    if (!c.camera_ok || (S.scen[c.id] || {}).noeat) return
    if (!fast && S.feeding_sessions.some((x) => x.cage_id === c.id && x.slot === slot && Date.parse(x.scheduled_for) >= day)) return // already recorded today
    const st = fast ? now + (6 + i * 4 + Math.floor(rnd() * 4)) * 1000 : base + (2 + Math.floor(rnd() * 8)) * MIN
    S.plan.push({ id: `${c.id}-${day}-${slot}`, cage_id: c.id, slot, sched: base, st, en: st + (fast ? (40 + Math.floor(rnd() * 15)) * 1000 : (18 + Math.floor(rnd() * 15)) * MIN) })
  })
}
function feedTick(now) {
  const day = dayStart(now), grace = S.settings.feed_grace_min * MIN, fin = new Set()
  SLOTS.forEach((slot) => {
    const sc = day + hm(S.feeding_schedule[slot + '_time']), key = day + slot
    if (now >= sc && !S.fired.has(key)) fire(slot, now, false)
    if (now >= sc + grace && !S.missed.has(key)) { S.missed.add(key); if (!S.feeding_sessions.some((x) => x.slot === slot && Date.parse(x.scheduled_for) >= day)) notify('feeding_missed', t.notif.feedMissed(t.feedLog.slot[slot])) }
  })
  S.plan = S.plan.filter((p) => { const done = advance(S, p, now); if (done) fin.add(p.slot); return !done })
  fin.forEach((slot) => { if (!S.plan.some((p) => p.slot === slot && p.sched >= day)) notify('feeding_done', t.notif.feedDone(t.feedLog.slot[slot], S.feeding_sessions.filter((x) => x.slot === slot && Date.parse(x.scheduled_for) >= day && x.ended_at).length)) })
  sortSessions(S)
  S.cages.forEach((c) => { c.snapshot_at = snapshotAt(S, c.id, now) })
}

// Simulated camera stream: the newest 10-minute bucket is updated in place, a new bucket starts every 10 minutes.
function tick() {
  const now = Date.now()
  S.cages.forEach((c) => {
    if (c.silent) return
    c.last_seen = iso(now)
    const arr = S.camera_readings[c.id], p = arr[arr.length - 1], sc = S.scen[c.id] || {}, tg = curve(now, rnd)
    if (sc.alert) tg.activity_index = 12
    const act = Math.max(0, Math.round(p.activity_index + (tg.activity_index - p.activity_index) * (sc.alert ? 0.45 : 0.3) + (rnd() - 0.5) * 1.2))
    if (now - Date.parse(p.recorded_at) >= BUCKET) { arr.push({ id: `${c.id}-${now}`, cage_id: c.id, recorded_at: iso(now), activity_index: act, cough_count: tg.cough_count }); if (arr.length > 144) arr.shift() } else p.activity_index = act
    if (sc.cough && coughLastHour(arr, now) < S.settings.cough_alert_per_h + 3) arr[arr.length - 1].cough_count += 1 // coughing spike: the count rises a little each tick
    if (sc.alert && act < 25) S.anomalies.forEach((a) => { if (a.auto && a.cage_id === c.id && a.status === 'open' && a.confidence_pct < 80) a.confidence_pct = 85 })
  })
  feedTick(now)
  S.cages.forEach((c) => { // detections that follow from the readings and the settings
    const v = cageView(S, c, now, isNight), st = S.settings
    if (v.cough >= st.cough_watch_per_h) { raise(c.id, 'coughing', 70, 'Repeated coughing sounds noted (from audio).'); if (v.cough >= st.cough_alert_per_h) S.anomalies.forEach((a) => { if (a.cage_id === c.id && a.kind === 'coughing' && a.status === 'open' && a.confidence_pct < 80) a.confidence_pct = 85 }) }
    if (v.gapH != null && v.gapH >= st.feed_gap_alert_h) raise(c.id, 'no_eating', 85, 'No feeding recorded for 24 hours.')
  })
  S.cages.forEach((c) => {
    const tier = cageView(S, c, now, isNight).tier
    if (tier !== 'normal' && !c.since) c.since = now
    if (tier === 'normal' && c.since) { c.followup = S.reports.some((r) => r.cage_id === c.id && Date.parse(r.created_at) >= c.since); c.since = null }
  })
  emit()
}
setInterval(tick, 5000)

export { slotStatus, hubSeries } from './feeding'
export const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
export const useStore = () => useSyncExternalStore(subscribe, () => S)
export const getState = () => S
export const me = (s) => s.accounts.find((a) => a.id === s.session) || null
export const splashSeen = () => { try { return sessionStorage.getItem('anomalvet.splash') === '1' } catch { return false } }
export const markSplash = () => { try { sessionStorage.setItem('anomalvet.splash', '1') } catch { /* ignore */ } }
export const setUi = (u) => { S.ui = { ...S.ui, ...u }; emit() }
export const actions = {
  signIn(email, password) { const a = S.accounts.find((x) => x.email === String(email).trim().toLowerCase()); if (!a || !String(password).length) return null; S.session = a.id; emit(); return a },
  signInAs(id) { S.session = id; emit() },
  signOut() { S.session = null; emit() },
  anomaly(id) {
    const pig = S.pigs.filter((p) => p.cage_id === id)[3]
    S.scen[id] = { ...(S.scen[id] || {}), alert: true }
    S.anomalies.unshift({ id: 'a' + Date.now(), cage_id: id, pig_id: pig.id, detected_at: iso(Date.now()), kind: 'inactive', confidence_pct: 60, status: 'open', note: 'Activity falling below the usual range.', snapshot: null, auto: true })
    notify('anomaly', t.notif.anomaly(lbl('inactive'), cg(id).name))
    emit()
  },
  detect(id, kind) { raise(id, kind, kind === 'bruise' ? 74 : 83, kind === 'bruise' ? 'Violet marks with a dark spot noted.' : 'Visible mark on the skin noted.', `anomaly-${kind}.jpg`, kind === 'bruise' ? 5 : 7); emit() },
  cough(id) { S.scen[id] = { ...(S.scen[id] || {}), cough: true }; emit() },
  noEating(id) { // the last 26 hours of feeding records are set aside, so the gap passes the alert limit; Back to normal puts them back
    const now = Date.now(), cut = now - (S.settings.feed_gap_alert_h + 2) * HR, keep = (x) => Date.parse(x.started_at) <= cut
    if (!S.stash[id]) S.stash[id] = { sessions: S.feeding_sessions.filter((x) => x.cage_id === id && !keep(x)), plan: S.plan.filter((p) => p.cage_id === id) }
    S.feeding_sessions = S.feeding_sessions.filter((x) => x.cage_id !== id || keep(x))
    S.plan = S.plan.filter((p) => p.cage_id !== id)
    S.scen[id] = { ...(S.scen[id] || {}), noeat: true }
    cg(id).snapshot_at = snapshotAt(S, id, now)
    raise(id, 'no_eating', 85, 'No feeding recorded for 24 hours.')
    emit()
  },
  feedNow() { // the next feeding that has not fired yet (or the afternoon one) is recorded now, in compressed time
    const now = Date.now(), day = dayStart(now), slot = SLOTS.find((x) => !S.fired.has(day + x)) || 'afternoon'
    S.feeding_sessions = S.feeding_sessions.filter((x) => !(x.slot === slot && Date.parse(x.scheduled_for) >= day))
    S.plan = S.plan.filter((p) => !(p.slot === slot && p.sched >= day))
    fire(slot, now, true); sortSessions(S); emit()
  },
  normal(id) {
    delete S.scen[id]
    const st = S.stash[id]
    if (st) { S.feeding_sessions.push(...st.sessions); S.plan.push(...st.plan); delete S.stash[id]; sortSessions(S); cg(id).snapshot_at = snapshotAt(S, id, Date.now()) }
    S.camera_readings[id].slice(-12).forEach((r) => { r.cough_count = 0 })
    S.anomalies.forEach((a) => { if (a.cage_id === id && a.status === 'open') a.status = 'resolved' })
    emit()
  },
  setSchedule(morning, afternoon) { // typed by the raiser. A time that has already passed today does not fire; recorded feedings are never rewritten
    const now = Date.now(), day = dayStart(now), old = S.feeding_schedule
    S.feeding_schedule = { ...old, morning_time: morning, afternoon_time: afternoon }
    SLOTS.forEach((slot) => {
      if (old[slot + '_time'] === S.feeding_schedule[slot + '_time']) return
      const k = day + slot, sc = day + hm(S.feeding_schedule[slot + '_time'])
      if (sc <= now) { S.fired.add(k); if (sc + S.settings.feed_grace_min * MIN <= now) S.missed.add(k) } else { S.fired.delete(k); S.missed.delete(k) }
    })
    emit()
  },
  markRead(id) { const n = S.notifications.find((x) => x.id === id); if (n) { n.read = true; emit() } },
  markAllRead() { S.notifications.forEach((n) => { n.read = true }); emit() },
  silent(id, mode) { const c = cg(id), s = S.settings; c.silent = mode; c.last_seen = iso(Date.now() - (mode === 'offline' ? s.heartbeat_limit_s + 60 : s.stale_multiplier * c.expected_interval_s + 20) * 1000); emit() },
  restore(id) { const c = cg(id); c.silent = null; c.last_seen = iso(Date.now()); emit() },
  camera(id, ok) { cg(id).camera_ok = ok; emit() },
  sendReport(rep) {
    const id = 'r' + Date.now(), r = { ...rep, id, created_at: iso(Date.now()), sent_at: null, sent_by: S.farm.raiser_name, status: 'queued' }
    S.reports.unshift(r); cg(rep.cage_id).followup = false; emit()
    setTimeout(() => { r.status = 'sent'; r.sent_at = iso(Date.now()); emit() }, 800 + rnd() * 800)
    setTimeout(() => { r.status = 'delivered'; notify('report', t.notif.report(cg(rep.cage_id).name)); emit() }, 2400 + rnd() * 800)
    return id
  },
  reset() { try { localStorage.removeItem(KEY) } catch { /* ignore */ } S = build(Date.now()); emit() }, // seeds restored and signed out
}
