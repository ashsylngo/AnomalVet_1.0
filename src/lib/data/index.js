import { useSyncExternalStore } from 'react'
import { hrOf, isNight } from '../time'
import { compose, readingsText } from '../report'
import { cageView, coughLastHour } from '../status'

const KEY = 'anomalvet.demo.v2', OLD_KEY = 'anomalvet.demo.v1', MIN = 6e4, HR = 36e5, DAY = 864e5, BUCKET = 10 * MIN
const iso = (m) => new Date(m).toISOString()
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

export function build(now) {
  const r = prng(20261026), rf = prng(20261127)
  const settings = { activity_watch: 35, activity_alert: 20, activity_high: 75, night_factor: 0.6, feed_gap_watch_h: 12, feed_gap_alert_h: 24, cough_watch_per_h: 6, cough_alert_per_h: 15, feed_grace_min: 30, stale_multiplier: 3, heartbeat_limit_s: 600, is_confirmed: false }
  const cages = [1, 2, 3].map((i) => ({ id: 'c' + i, name: 'C' + i, pig_capacity: 10, expected_interval_s: 60, last_seen: iso(now - i * 8000), camera_ok: true, since: i === 2 ? now - 30 * MIN : null, followup: false, silent: null }))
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
  const feeding_schedule = { farm_id: 'f1', morning_time: '07:00', afternoon_time: '16:00' }
  const hm = (x) => { const [h, m] = x.split(':'); return h * HR + m * MIN }
  const today = Math.floor((now + 8 * HR) / DAY) * DAY - 8 * HR // start of today in Manila, as UTC ms
  const feeding_sessions = []
  cages.forEach((c) => { for (let d = 29; d >= 0; d--) [['morning', feeding_schedule.morning_time], ['afternoon', feeding_schedule.afternoon_time]].forEach(([slot, tm]) => {
    const sched = today - d * DAY + hm(tm), st = sched + (2 + Math.floor(rf() * 8)) * MIN, en = st + (18 + Math.floor(rf() * 15)) * MIN
    if (st <= now) feeding_sessions.push({ id: `${c.id}-${d}-${slot}`, cage_id: c.id, slot, scheduled_for: iso(sched), started_at: iso(st), ended_at: en <= now ? iso(en) : null })
  }) })
  const A = (id, c, pk, kind, conf, ago, status, note) => ({ id, cage_id: c, pig_id: pk ? `${c}-p${pk}` : null, detected_at: iso(now - ago), kind, confidence_pct: conf, status, note, snapshot: null })
  const anomalies = [
    A('a1', 'c2', 4, 'inactive', 72, 25 * MIN, 'open', 'Activity below the usual range for this time of day.'),
    A('a2', 'c1', null, 'inactive', 78, 9 * HR, 'resolved', 'Short drop in activity.'),
    A('a3', 'c3', 7, 'other', 66, 15 * HR, 'reported', 'Pig standing apart from the group.'),
    A('a4', 'c1', 2, 'coughing', 58, 48 * HR, 'reported', 'Repeated coughing sounds noted.'),
    A('a5', 'c2', 9, 'wound', 83, 96 * HR, 'resolved', 'Visible mark on the skin noted.'),
    A('a6', 'c3', 5, 'bruise', 61, 144 * HR, 'resolved', 'Violet marks noted.'),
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
  return {
    accounts, session: null, farm, settings, cages, pigs, camera_readings, feeding_schedule, feeding_sessions, anomaly_catalog: CATALOG.map(([id, label, description]) => ({ id, label, description })), anomalies, reports, signs: SIGNS.map(([id, label]) => ({ id, label })), template: TEMPLATE,
    // 1.1 content, kept for Care & Supplies and the Reports form until Phase 3 replaces it with providers
    vets: [{ id: 'v1', name: 'Dr. Elena Reyes', clinic_name: 'Greenleaf Agrivet & Vet Clinic', address: '12 Orchid Street, Barangay Riverside, Riverside City', phone: '0900 000 0000', email: 'hello@greenleaf.example', hours: 'Mon to Sat, 8:00 AM to 5:00 PM', services: 'Farm animal check-ups, herd health visits, consultation by message, feed and supply counter', is_placeholder: true }],
    stores: [{ id: 's1', name: 'Harvest Feed & Supply', address: '48 Harvest Lane, Barangay Lakeview, Riverside City', phone: '0900 000 0001', email: 'hello@harvestfeed.example', hours: 'Mon to Sat, 7:00 AM to 6:00 PM', carries: 'Starter and grower feed, vitamin and mineral supplements, gloves, disinfectant, farm supplies', is_placeholder: true }],
    scen: {}, ui: { delay: 0, error: false },
  }
}

let S
const subs = new Set()
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ session: S.session, reports: S.reports, anomalies: S.anomalies })) } catch { /* storage blocked: keep running */ } }
function init() {
  try { localStorage.removeItem(OLD_KEY) } catch { /* ignore */ }
  S = build(Date.now())
  const p = load()
  if (p && Array.isArray(p.reports) && Array.isArray(p.anomalies)) { S.reports = p.reports; S.anomalies = p.anomalies; if (S.accounts.some((a) => a.id === p.session)) S.session = p.session }
}
function emit() { S = { ...S }; save(); subs.forEach((f) => f()) }
init()

// Simulated camera stream: the newest 10-minute bucket is updated in place, a new bucket starts every 10 minutes.
function tick() {
  const now = Date.now()
  S.cages.forEach((c) => {
    if (c.silent) return
    c.last_seen = iso(now)
    const arr = S.camera_readings[c.id], p = arr[arr.length - 1], sc = S.scen[c.id], tg = curve(now, rnd)
    if (sc === 'alert') tg.activity_index = 12
    const act = Math.max(0, Math.round(p.activity_index + (tg.activity_index - p.activity_index) * (sc ? 0.45 : 0.3) + (rnd() - 0.5) * 1.2))
    if (now - Date.parse(p.recorded_at) >= BUCKET) { arr.push({ id: `${c.id}-${now}`, cage_id: c.id, recorded_at: iso(now), activity_index: act, cough_count: tg.cough_count }); if (arr.length > 144) arr.shift() } else p.activity_index = act
    if (sc === 'alert' && act < 25) S.anomalies.forEach((a) => { if (a.auto && a.cage_id === c.id && a.status === 'open' && a.confidence_pct < 80) a.confidence_pct = 85 })
  })
  S.cages.forEach((c) => {
    const tier = cageView(S, c, now, isNight).tier
    if (tier !== 'normal' && !c.since) c.since = now
    if (tier === 'normal' && c.since) { c.followup = S.reports.some((r) => r.cage_id === c.id && Date.parse(r.created_at) >= c.since); c.since = null }
  })
  emit()
}
setInterval(tick, 5000)

const cg = (id) => S.cages.find((c) => c.id === id)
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
    S.scen[id] = 'alert'
    S.anomalies.unshift({ id: 'a' + Date.now(), cage_id: id, pig_id: pig.id, detected_at: iso(Date.now()), kind: 'inactive', confidence_pct: 60, status: 'open', note: 'Activity falling below the usual range.', snapshot: null, auto: true })
    emit()
  },
  normal(id) { delete S.scen[id]; S.anomalies.forEach((a) => { if (a.cage_id === id && a.status === 'open') a.status = 'resolved' }); emit() },
  silent(id, mode) { const c = cg(id), s = S.settings; c.silent = mode; c.last_seen = iso(Date.now() - (mode === 'offline' ? s.heartbeat_limit_s + 60 : s.stale_multiplier * c.expected_interval_s + 20) * 1000); emit() },
  restore(id) { const c = cg(id); c.silent = null; c.last_seen = iso(Date.now()); emit() },
  camera(id, ok) { cg(id).camera_ok = ok; emit() },
  sendReport(rep) {
    const id = 'r' + Date.now(), r = { ...rep, id, created_at: iso(Date.now()), sent_at: null, sent_by: S.farm.raiser_name, status: 'queued' }
    S.reports.unshift(r); cg(rep.cage_id).followup = false; emit()
    setTimeout(() => { r.status = 'sent'; r.sent_at = iso(Date.now()); emit() }, 800 + rnd() * 800)
    setTimeout(() => { r.status = 'delivered'; emit() }, 2400 + rnd() * 800)
    return id
  },
  reset() { try { localStorage.removeItem(KEY) } catch { /* ignore */ } S = build(Date.now()); emit() }, // seeds restored and signed out
}
