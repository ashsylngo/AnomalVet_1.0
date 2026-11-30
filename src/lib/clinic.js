// Pure helpers for the Clinic screens. Callers pass the store state.
// The inbox holds the reports whose delivery row for this shop has reached Delivered, newest first.
export const inboxOf = (s, pid) => {
  const ids = new Set(s.report_recipients.filter((x) => x.provider_id === pid && x.status === 'delivered').map((x) => x.report_id))
  return s.reports.filter((r) => ids.has(r.id)).sort((a, b) => b.created_at.localeCompare(a.created_at))
}
export const unreadOf = (list) => list.filter((r) => !r.read_by_provider).length
// A client farm's side of the inbox: its reports, the newest report time and the unread count.
export const clientStats = (list, client) => { const mine = list.filter((r) => r.farm_id === client.farm_id); return { reports: mine, last: mine.length ? Date.parse(mine[0].created_at) : 0, unread: unreadOf(mine) } }
export const farmName = (r) => (r.from_name.includes(', ') ? r.from_name.split(', ').slice(1).join(', ') : r.from_name)
