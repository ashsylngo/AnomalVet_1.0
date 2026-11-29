// Feeding schedule helpers (pure). The data layer in index.js owns the state and the timers.
export const MIN = 6e4, HR = 36e5, DAY = 864e5, SLOTS = ['morning', 'afternoon']
export const iso = (m) => new Date(m).toISOString()
export const hm = (x) => { const [h, m] = x.split(':'); return h * HR + m * MIN }
export const dayStart = (now) => Math.floor((now + 8 * HR) / DAY) * DAY - 8 * HR // start of the Manila day, as UTC ms

// A plan entry is a session the camera will record: it starts at st and ends at en (ms). It becomes a record in feeding_sessions once the start passes, and is closed once the end passes.
// Returns true when the entry is finished and can leave the plan.
export function advance(S, p, now) {
  if (p.st > now) return false
  let x = S.feeding_sessions.find((y) => y.id === p.id)
  if (!x) { x = { id: p.id, cage_id: p.cage_id, slot: p.slot, scheduled_for: iso(p.sched), started_at: iso(p.st), ended_at: null }; S.feeding_sessions.push(x) }
  if (p.en <= now) { x.ended_at = iso(p.en); return true }
  return false
}
export const sortSessions = (S) => S.feeding_sessions.sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at))
// The still photo of a cage is taken when a feeding starts, so its capture time is the latest feeding start.
export const snapshotAt = (S, cageId, now) => { const f = S.feeding_sessions.filter((x) => x.cage_id === cageId && Date.parse(x.started_at) <= now).at(-1); return f ? f.started_at : null }

// Today's state of one slot, for the feeding schedule card: waiting, started, done or missed (not detected yet).
export function slotStatus(S, slot, now) {
  const day = dayStart(now), sched = day + hm(S.feeding_schedule[slot + '_time'])
  const ss = S.feeding_sessions.filter((x) => x.slot === slot && Date.parse(x.scheduled_for) >= day && Date.parse(x.started_at) <= now)
  if (!ss.length) return now >= sched + S.settings.feed_grace_min * MIN ? { state: 'missed' } : { state: 'waiting' }
  const pending = S.plan.some((p) => p.slot === slot && p.sched >= day)
  return !pending && ss.every((x) => x.ended_at) ? { state: 'done', at: Math.max(...ss.map((x) => Date.parse(x.ended_at))) } : { state: 'started', at: Math.min(...ss.map((x) => Date.parse(x.started_at))) }
}
// Data hub series for one cage, oldest first. Today's average comes from the last 24 hours of readings, earlier days from daily_summaries.
export function hubSeries(S, cageId, days, now, label) {
  const day = dayStart(now), arr = S.camera_readings[cageId], out = []
  for (let d = days - 1; d >= 0; d--) {
    const t0 = day - d * DAY, sm = S.daily_summaries.find((x) => x.cage_id === cageId && Date.parse(x.day) === t0)
    const act = d === 0 ? Math.round(arr.reduce((a, r) => a + r.activity_index, 0) / arr.length) : sm ? sm.avg_activity : null
    const dur = (slot) => { const x = S.feeding_sessions.find((y) => y.cage_id === cageId && y.slot === slot && Date.parse(y.scheduled_for) >= t0 && Date.parse(y.scheduled_for) < t0 + DAY && y.ended_at); return x ? Math.max(1, Math.round((Date.parse(x.ended_at) - Date.parse(x.started_at)) / MIN)) : null }
    out.push({ label: label(t0), activity: act, morning: dur('morning'), afternoon: dur('afternoon') })
  }
  return out
}
