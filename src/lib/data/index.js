import { useSyncExternalStore } from 'react'
import { hrOf, isNight, fmtTime } from '../time'
import { t } from '../../strings/en'
import { MIN, HR, DAY, SLOTS, iso, hm, dayStart, advance, sortSessions, snapshotAt } from './feeding'
import { reportItem, subjectOf } from '../report'
import { cageView, coughLastHour } from '../status'
import { clinicSeed, makeIncoming } from './clinicSeed'
import { chatSeed } from './chatSeed'
import { makeChat } from './chatActions'

const KEY = 'anomalvet.demo.v2', OLD_KEY = 'anomalvet.demo.v1', BUCKET = 10 * MIN
const prng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const rnd = prng(Date.now())
const CATALOG = [['bruise', 'Bruise (pasa)', 'Violet marks with a dark spot.'], ['wound', 'Wound (sugat)', 'Visible break or mark on the skin.'], ['inactive', 'Inactive', 'Barely moves.'], ['no_eating', 'No eating for 24 hrs', 'No feeding recorded for 24 hours. Shows the last recorded eat times.'], ['coughing', 'Coughing pattern', 'Repeated coughing sounds (from audio).'], ['other', 'Other', 'Free text note.']]
// Wording for the Detected anomalies block and the message opener (report templates).
const TEMPLATES = [{ id: 'anomaly_line', body: 'Cage {CAGE}. Detected {WHEN}.{PIG} Confidence {CONF}%.' }, { id: 'opener', body: 'Please have a veterinarian look at cage {CAGE}.' }]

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
  const farm = { id: 'f1', name: 'Myrna Saylongo Piggery', raiser_name: 'Juan Dela Cruz' }
  // Two accounts only. Emails are shown in the gear. The sign-in form accepts either email with any non-empty password.
  const accounts = [
    { id: 'acc-farm', role: 'farm', email: 'raiser@saylongo.example', display_name: 'Juan Dela Cruz', menu_name: 'Juan Dela Cruz', org_name: 'Myrna Saylongo Piggery', farm_id: 'f1', logo: 'farm-riverbend.svg' },
    { id: 'acc-clinic', role: 'clinic', email: 'clinic@rosario.example', display_name: 'Rosario Veterinary Clinic', menu_name: 'Clinic account', org_name: 'Rosario Veterinary Clinic', provider_id: 'p1', logo: 'p1-greenleaf.svg' },
  ]
  const MINS = (n) => iso(now - n * MIN)
  const providers = [
    { id: 'p1', name: 'Rosario Veterinary Clinic', kind: 'both', hours: 'Mon to Sat, 8:00 AM to 5:00 PM', address: '12 Orchid Street, Barangay Riverside, Riverside City', services: [['Farm animal check-ups', 'clinic'], ['Herd health visits', 'clinic'], ['Consultation by message', 'clinic'], ['Feed and supply counter', 'store'], ['Gloves, disinfectant and farm supplies', 'store']], email: 'hello@rosario.example', phone: '0900 000 0000', logo: 'p1-greenleaf.svg', is_placeholder: true },
    { id: 'p2', name: 'Northfield Veterinary Clinic', kind: 'clinic', hours: 'Mon to Fri, 8:00 AM to 5:00 PM. Sat, 8:00 AM to 12:00 PM', address: '27 Maple Row, Barangay Northfield, Riverside City', services: [['Farm animal check-ups', 'clinic'], ['Herd health visits', 'clinic'], ['On-farm visits by appointment', 'clinic'], ['Consultation by message', 'clinic']], email: 'hello@northfieldvet.example', phone: '0900 000 0002', logo: 'p2-northfield.svg', is_placeholder: true },
    { id: 'p3', name: 'Harvest Feed & Supply', kind: 'store', hours: 'Mon to Sat, 7:00 AM to 6:00 PM', address: '48 Harvest Lane, Barangay Lakeview, Riverside City', services: [['Starter and grower feed', 'store'], ['Vitamin and mineral supplements', 'store'], ['Gloves and disinfectant', 'store'], ['Feeders, drinkers and farm supplies', 'store']], email: 'hello@harvestfeed.example', phone: '0900 000 0001', logo: 'p3-harvest.svg', is_placeholder: true },
  ].map((p) => ({ ...p, services: p.services.map(([name, kind]) => ({ name, kind })) }))
  const vets = [['v1', 'p1', 'Dr. Elena Reyes', 'online_remote', 18], ['v2', 'p1', 'Dr. Marco Villanueva', 'onsite', 125], ['v3', 'p2', 'Dr. Ana Bautista', 'unavailable', 300]]
    .map(([id, pid, name, availability, ago]) => ({ id, provider_id: pid, name, shop_name: providers.find((p) => p.id === pid).name, availability, updated_at: MINS(ago) }))
  // Generic product names only: no brand, dosage or usage text.
  const inventory_items = [
    ['i1', 'p1', 'Starter pig feed, 25 kg sack', 'feed', 'sack', 18, 6, 'grain', 26], ['i2', 'p1', 'Grower pig feed, 50 kg sack', 'feed', 'sack', 4, 6, 'grain', 95], ['i3', 'p1', 'Finisher pig feed, 50 kg sack', 'feed', 'sack', 0, 6, 'grain', 140],
    ['i4', 'p1', 'Vitamin and mineral premix', 'supplements', 'pack', 22, 8, 'bottle', 60], ['i5', 'p1', 'Electrolyte powder', 'supplements', 'pack', 30, 10, 'bottle', 210],
    ['i6', 'p1', 'Disposable gloves', 'supplies', 'box', 12, 4, 'box', 180], ['i7', 'p1', 'Disinfectant concentrate', 'supplies', 'bottle', 9, 3, 'drop', 75],
    ['i8', 'p1', 'Antiseptic spray', 'medicine', 'bottle', 5, 5, 'bottle', 45], ['i9', 'p1', 'Dewormer', 'medicine', 'bottle', 11, 4, 'capsule', 320], ['i10', 'p1', 'Vitamin B complex injectable', 'medicine', 'vial', 16, 6, 'vial', 400],
    ['i11', 'p3', 'Starter pig feed, 25 kg sack', 'feed', 'sack', 40, 10, 'grain', 12], ['i12', 'p3', 'Grower pig feed, 50 kg sack', 'feed', 'sack', 3, 8, 'grain', 50], ['i13', 'p3', 'Vitamin and mineral premix', 'supplements', 'pack', 15, 5, 'bottle', 130],
    ['i14', 'p3', 'Disposable gloves', 'supplies', 'box', 20, 6, 'box', 90], ['i15', 'p3', 'Disinfectant concentrate', 'supplies', 'bottle', 0, 4, 'drop', 240], ['i16', 'p3', 'Antiseptic spray', 'medicine', 'bottle', 9, 3, 'bottle', 160],
  ].map(([id, provider_id, name, category, unit, quantity, low_at, icon, ago]) => ({ id, provider_id, name, category, unit, quantity, low_at, icon, updated_at: MINS(ago) }))
  // Past reports: new shape (to many providers, one delivery row each). Detections inside them are frozen copies.
  const item = (id) => reportItem({ cages, pigs }, anomalies.find((a) => a.id === id))
  const R = (id, ago, to, subject_type, subject_text, severity, body, cage_id, aids, attachments, read) => ({ id, created_at: iso(now - ago * HR), farm_id: farm.id, from_name: `${farm.raiser_name}, ${farm.name}`, subject_type, subject_text, severity, body, cage_id, anomaly_ids: aids, anomalies: aids.map(item), attachments, read_by_provider: read, to })
  const raw = [
    R('r1', 14, ['p1'], 'anomaly_findings', '', 'routine', 'PIG-C3-07 ate less than usual at the morning feeding and is standing apart from the group. Please have a veterinarian look when possible.', 'c3', ['a3'], [], false),
    R('r2', 46, ['p1'], 'anomaly_findings', '', 'urgent', 'Repeated coughing in cage C1 since the morning. Some pigs are keeping apart from the others.', 'c1', ['a4'], [{ name: 'c1-morning.jpg', type: 'image/jpeg', size: 184320 }], false),
    R('r3', 94, ['p1'], 'anomaly_findings', '', 'urgent', 'PIG-C2-09 has a visible mark on the skin and walks slowly. Photo attached.', 'c2', ['a5'], [{ name: 'pig-c2-09.jpg', type: 'image/jpeg', size: 612352 }], true),
    R('r4', 120, ['p1'], 'others', 'Group huddled in cage C3', 'routine', 'The pigs in cage C3 are huddled together in the corner. Please let us know when a veterinarian can look.', 'c3', [], [], true),
    R('r5', 142, ['p2'], 'anomaly_findings', '', 'routine', 'Violet marks noticed on PIG-C3-05. The detection and its photo are included.', 'c3', ['a6'], [], true),
    R('r6', 30, ['p3'], 'medicine_availability', '', 'routine', 'Do you have the vitamin and mineral premix and antiseptic spray in stock this week? Please tell us when they can be picked up.', null, [], [], true),
  ].sort((a, b) => b.created_at.localeCompare(a.created_at))
  const reports = raw.map(({ to, ...r }) => r)
  const report_recipients = raw.flatMap((r) => r.to.map((pid) => ({ id: `${r.id}-${pid}`, report_id: r.id, provider_id: pid, status: 'delivered', updated_at: iso(Date.parse(r.created_at) + 4000) })))
  const ch = chatSeed({ now, HR, iso }) // conversations, messages and scripted replies
  const cs = clinicSeed({ now, HR, MIN, iso }) // client farms, past reports from the other two client farms, clinic notifications
  reports.push(...cs.reports); reports.sort((a, b) => b.created_at.localeCompare(a.created_at)); report_recipients.push(...cs.recipients)
  // Daily summaries: 29 earlier days per cage (today's average is taken from the last 24 hours of readings). Small dips match the earlier detections.
  const rs = prng(20261128), daily_summaries = []
  cages.forEach((c, ci) => { for (let d = 29; d >= 1; d--) {
    let avg = 51 + (rs() - 0.5) * 5, cough = Math.round(11 + (rs() - 0.5) * 8)
    if (ci === 2 && d === 6) avg -= 6
    if (ci === 1 && d === 4) avg -= 5
    if (ci === 0 && d === 2) cough += 12
    daily_summaries.push({ id: `${c.id}-d${d}`, cage_id: c.id, day: iso(today - d * DAY), avg_activity: Math.round(avg), cough_total: cough })
  } })
  const notifications = [['n1', 'afternoon', 40], ['n2', 'morning', 36]].map(([id, sl, m]) => ({ id, role: 'farm', kind: 'feeding_done', text: t.notif.feedDone(t.feedLog.slot[sl], 3), created_at: iso(today - DAY + hm(feeding_schedule[sl + '_time']) + m * MIN), read: true })).concat(cs.notifications)
  return {
    accounts, session: null, farm, settings, cages, pigs, camera_readings, feeding_schedule, feeding_sessions, daily_summaries, plan: open, fired, missed, stash: {}, notifications, anomaly_catalog: CATALOG.map(([id, label, description]) => ({ id, label, description })), anomalies, reports, report_recipients, report_templates: TEMPLATES, providers, vets, inventory_items, clients: cs.clients, conversations: ch.conversations, messages: ch.messages, scripted_replies: ch.replies,
    seed: `${farm.name}|${providers[0].name}`, scen: {}, inc: 0, cinc: { farm: 0, provider: 0 }, ui: { delay: 0, error: false },
  }
}

let S
const subs = new Set()
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ session: S.session, reports: S.reports, anomalies: S.anomalies, feeding_schedule: S.feeding_schedule, notifications: S.notifications, report_recipients: S.report_recipients, inventory_items: S.inventory_items, vets: S.vets, providers: S.providers, conversations: S.conversations, messages: S.messages, seed: S.seed })) } catch { /* storage blocked: keep running */ } }
function init() {
  try { localStorage.removeItem(OLD_KEY) } catch { /* ignore */ }
  let p = load()
  const ok = (x) => typeof x === 'string' && /^\d\d:\d\d$/.test(x), fs = p && p.feeding_schedule
  S = build(Date.now(), fs && ok(fs.morning_time) && ok(fs.afternoon_time) ? fs : null)
  if (p && p.seed !== S.seed) { p = null; S = build(Date.now(), null) } // a save made under other demo names (farm and clinic) is dropped, so no old name lingers
  if (p && Array.isArray(p.anomalies)) S.anomalies = p.anomalies.filter((a) => !(a.auto && a.status === 'open')) // detections made by a scenario do not outlive the page
  // Reports saved by an earlier phase have the old shape and are dropped. A delivery that was still in flight when the page closed is completed.
  if (p && Array.isArray(p.reports) && Array.isArray(p.report_recipients) && p.reports.every((r) => r && r.subject_type && Array.isArray(r.anomalies))) {
    const seeds = S.reports.filter((r) => !p.reports.some((x) => x.id === r.id) && r.farm_id !== S.farm.id) // past reports from other client farms that an older save does not have
    S.reports = [...p.reports, ...seeds].sort((a, b) => b.created_at.localeCompare(a.created_at))
    S.report_recipients = [...p.report_recipients, ...S.report_recipients.filter((x) => seeds.some((r) => r.id === x.report_id))].map((x) => (x.status === 'delivered' ? x : { ...x, status: 'delivered' }))
  }
  if (p && S.accounts.some((a) => a.id === p.session)) S.session = p.session
  if (p && Array.isArray(p.notifications)) S.notifications = [...p.notifications, ...S.notifications.filter((n) => n.role === 'clinic' && !p.notifications.some((x) => x.role === 'clinic'))]
  // Clinic edits: inventory, veterinarian availability and the shop profile (checked for shape before use)
  if (p && Array.isArray(p.inventory_items) && p.inventory_items.every((i) => i && i.id && i.provider_id && typeof i.name === 'string' && Number.isInteger(i.quantity))) S.inventory_items = p.inventory_items
  if (p && Array.isArray(p.vets) && p.vets.every((v) => v && v.id && ['online_remote', 'onsite', 'unavailable'].includes(v.availability))) S.vets = p.vets
  if (p && Array.isArray(p.providers) && p.providers.length === S.providers.length && p.providers.every((x) => x && x.id && typeof x.name === 'string' && Array.isArray(x.services))) S.providers = p.providers
  // Chat: saved conversations and messages (checked for shape before use). An older save has none and keeps the seeds.
  if (p && Array.isArray(p.conversations) && Array.isArray(p.messages) && p.conversations.every((c) => c && c.id && c.farm_id && c.provider_id && c.seen_by_farm && c.seen_by_provider) && p.messages.every((m) => m && m.sent_at && typeof m.text === 'string' && ['farm', 'provider'].includes(m.sender) && p.conversations.some((c) => c.id === m.conversation_id))) { S.conversations = p.conversations; S.messages = p.messages }
  syncShop()
}
// The Clinic account carries its shop's name, and each veterinarian carries the shop name too.
function syncShop() {
  const p = S.providers.find((x) => x.id === 'p1'), a = S.accounts.find((x) => x.role === 'clinic')
  if (!p || !a) return
  a.org_name = p.name; a.display_name = p.name
  S.vets.forEach((v) => { if (v.provider_id === p.id) v.shop_name = p.name })
}
function emit() { S = { ...S }; save(); subs.forEach((f) => f()) }
init()

let nid = 0, uid = 100
const cg = (id) => S.cages.find((c) => c.id === id)
const lbl = (k) => S.anomaly_catalog.find((x) => x.id === k).label
const notify = (kind, text, role = 'farm', conv) => { S.notifications.unshift({ id: `n${Date.now()}-${++nid}`, role, kind, text, created_at: iso(Date.now()), read: false, ...(conv ? { conv } : {}) }); if (S.notifications.filter((n) => n.role === role).length > 50) S.notifications.splice(S.notifications.findLastIndex((n) => n.role === role), 1) }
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
    if (tier === 'normal' && c.since) { c.followup = S.reports.some((r) => r.farm_id === S.farm.id && r.cage_id === c.id && Date.parse(r.created_at) >= c.since); c.since = null }
  })
  emit()
}
setInterval(tick, 5000)
const chat = makeChat({ get: () => S, emit, notify, rnd })
chat.resume()

export { slotStatus, hubSeries } from './feeding'
export const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
export const useStore = () => useSyncExternalStore(subscribe, () => S)
export const getState = () => S
export const me = (s) => s.accounts.find((a) => a.id === s.session) || null
export const splashSeen = () => { try { return sessionStorage.getItem('anomalvet.splash') === '1' } catch { return false } }
export const markSplash = () => { try { sessionStorage.setItem('anomalvet.splash', '1') } catch { /* ignore */ } }
export const setUi = (u) => { S.ui = { ...S.ui, ...u }; emit() }
export const actions = {
  ...chat,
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
  markAllRead(role) { S.notifications.forEach((n) => { if (!role || n.role === role) n.read = true }); emit() },
  silent(id, mode) { const c = cg(id), s = S.settings; c.silent = mode; c.last_seen = iso(Date.now() - (mode === 'offline' ? s.heartbeat_limit_s + 60 : s.stale_multiplier * c.expected_interval_s + 20) * 1000); emit() },
  restore(id) { const c = cg(id); c.silent = null; c.last_seen = iso(Date.now()); emit() },
  camera(id, ok) { cg(id).camera_ok = ok; emit() },
  sendReport(rep) { // one delivery row per recipient: Queued, then Sent, then Delivered. Nothing leaves the browser.
    const now = Date.now(), id = 'r' + now
    const r = { id, created_at: iso(now), farm_id: S.farm.id, from_name: `${S.farm.raiser_name}, ${S.farm.name}`, subject_type: rep.subject_type, subject_text: rep.subject_text, severity: rep.severity, body: rep.body, cage_id: rep.cage_id || null, anomaly_ids: rep.anomalies.map((a) => a.id), anomalies: rep.anomalies, attachments: rep.attachments, read_by_provider: false }
    const rows = rep.to.map((pid) => ({ id: `${id}-${pid}`, report_id: id, provider_id: pid, status: 'queued', updated_at: iso(now) }))
    S.reports.unshift(r); S.report_recipients.push(...rows)
    new Set([r.cage_id, ...rep.anomalies.map((a) => a.cage_id)]).forEach((c) => { if (c && cg(c)) cg(c).followup = false })
    emit()
    rows.forEach((row, i) => {
      const step = (status, ms) => setTimeout(() => {
        if (!S.report_recipients.includes(row)) return // the demo was reset meanwhile
        row.status = status; row.updated_at = iso(Date.now())
        if (status === 'delivered' && row.provider_id === 'p1') notify('report_in', t.notif.reportIn(subjectOf(r), S.farm.name), 'clinic') // the report is now in the clinic inbox
        if (status === 'delivered' && rows.every((x) => x.status === 'delivered')) notify('report', t.notif.report(subjectOf(r), rows.length))
        emit()
      }, ms)
      step('sent', 800 + rnd() * 800 + i * 350); step('delivered', 2400 + rnd() * 800 + i * 500)
    })
    return id
  },
  // Clinic actions (Phase 4). Inventory and shop profile belong to the Clinic account's shop (p1).
  readReport(id) { const r = S.reports.find((x) => x.id === id); if (r && !r.read_by_provider) { r.read_by_provider = true; emit() } },
  stock(id, qty) { const i = S.inventory_items.find((x) => x.id === id); if (i) { i.quantity = Math.max(0, Math.floor(qty)); i.updated_at = iso(Date.now()); emit() } },
  addItem(it) { S.inventory_items.unshift({ id: `i${Date.now()}`, provider_id: 'p1', updated_at: iso(Date.now()), ...it }); emit() },
  deleteItem(id) { S.inventory_items = S.inventory_items.filter((x) => !(x.id === id && x.provider_id === 'p1')); emit() },
  saveShop(f) { const p = S.providers.find((x) => x.id === 'p1'); Object.assign(p, f); syncShop(); emit() },
  setAvail(id, availability) { // applies at once and shows on the Farm side; the Clinic bell gets a confirmation
    const v = S.vets.find((x) => x.id === id); if (!v || v.availability === availability) return
    v.availability = availability; v.updated_at = iso(Date.now())
    notify('avail', t.notif.availSet(v.name, availability === 'onsite' ? t.care.avail.onsite(v.shop_name) : t.care.avail[availability]), 'clinic')
    emit()
  },
  cycleVet() { const v = S.vets.find((x) => x.provider_id === 'p1'), o = ['online_remote', 'onsite', 'unavailable']; if (v) this.setAvail(v.id, o[(o.indexOf(v.availability) + 1) % o.length]) },
  incomingReport() { // a client farm's report arrives, already delivered, with a Clinic bell notification
    const { report, recipient } = makeIncoming(S.inc++, { now: Date.now(), MIN, iso })
    S.reports.unshift(report); S.report_recipients.push(recipient)
    notify('report_in', t.notif.reportIn(subjectOf(report), report.from_name.split(', ')[1]), 'clinic'); emit()
  },
  reset() { try { localStorage.removeItem(KEY) } catch { /* ignore */ } S = build(Date.now()); emit() }, // seeds restored and signed out
}
