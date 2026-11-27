const rank = { normal: 0, watch: 1, alert: 2 }
const worse = (a, b) => (rank[a] >= rank[b] ? a : b)
const hi = (v, w, a) => (v >= a ? 'alert' : v >= w ? 'watch' : 'normal')
const lo = (v, w, a) => (v < a ? 'alert' : v < w ? 'watch' : 'normal')
// m = { activity, cough (events in the last hour), gapH (hours since the last feeding ended, or null) }
export function cageTier(m, anoms, s, night) {
  const f = night ? s.night_factor : 1
  let t = 'normal'
  if (m) {
    t = worse(t, lo(m.activity, s.activity_watch * f, s.activity_alert * f))
    t = worse(t, hi(m.cough, s.cough_watch_per_h, s.cough_alert_per_h))
    if (m.gapH != null) t = worse(t, hi(m.gapH, s.feed_gap_watch_h, s.feed_gap_alert_h))
  }
  const open = anoms.filter((a) => a.status === 'open')
  if (open.length) t = worse(t, 'watch')
  if (open.some((a) => a.confidence_pct >= 80)) t = 'alert'
  return t
}
export const activityLabel = (v, s, night) => (v >= s.activity_high ? 'high' : v < s.activity_watch * (night ? s.night_factor : 1) ? 'inactive' : 'normal')
export const coughLastHour = (arr, now) => arr.reduce((n, r) => (Date.parse(r.recorded_at) > now - 36e5 && Date.parse(r.recorded_at) <= now ? n + r.cough_count : n), 0)
export const lastFeeding = (sessions, cageId, now) => sessions.filter((x) => x.cage_id === cageId && Date.parse(x.started_at) <= now).at(-1) || null
export const freshness = (lastSeen, cage, s, now) => {
  const age = (now - Date.parse(lastSeen)) / 1000
  return { age, state: age > s.heartbeat_limit_s ? 'offline' : age > s.stale_multiplier * cage.expected_interval_s ? 'stale' : 'live' }
}
export function cageView(s, c, now, isNight) {
  const arr = s.camera_readings[c.id], last = arr[arr.length - 1], all = s.anomalies.filter((a) => a.cage_id === c.id), night = isNight(now)
  const feed = lastFeeding(s.feeding_sessions, c.id, now), gapH = feed ? (feed.ended_at ? (now - Date.parse(feed.ended_at)) / 36e5 : 0) : null
  const cough = coughLastHour(arr, now)
  return { last, cough, feed, gapH, label: activityLabel(last.activity_index, s.settings, night), open: all.filter((a) => a.status === 'open'), pigs: s.pigs.filter((p) => p.cage_id === c.id), fresh: freshness(c.last_seen, c, s.settings, now), tier: cageTier({ activity: last.activity_index, cough, gapH }, all, s.settings, night) }
}
export function suggestion(c, tier, reports) {
  if (tier !== 'normal' && c.since && !reports.some((r) => r.cage_id === c.id && Date.parse(r.created_at) >= c.since)) return 'new'
  if (tier === 'normal' && c.followup) return 'follow'
  return null
}
