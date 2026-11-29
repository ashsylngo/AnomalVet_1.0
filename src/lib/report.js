import { t } from '../strings/en'
export const compose = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (_, k) => (k in v ? v[k] : ''))
export const tpl = (s, id) => s.report_templates.find((x) => x.id === id).body
// Subject line of a report: the option name, or the typed text for Others.
export const subjectOf = (r) => (r.subject_type === 'others' ? r.subject_text : r.subject_type ? t.composer.subjects[r.subject_type] : '')
export const fmtSize = (b) => (b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} ${t.size.kb}` : `${(b / 1048576).toFixed(1)} ${t.size.mb}`)
// A detection as it is written into a report: a frozen copy, so the report keeps its text when the detection changes later.
// withCage: use the cage's camera photo when the detection has none of its own (not for seeded past reports).
export function reportItem(s, a, withCage) {
  const c = s.cages.find((x) => x.id === a.cage_id), pig = a.pig_id && s.pigs.find((p) => p.id === a.pig_id), own = !!a.snapshot, cam = withCage && c.camera_ok && c.snapshot_at
  return { id: a.id, kind: a.kind, cage_id: c.id, cage: c.name, detected_at: a.detected_at, pig: pig ? pig.tag : null, confidence_pct: a.confidence_pct, note: a.kind === 'other' ? a.note : '', snapshot: own ? a.snapshot : cam ? c.snapshot : null, snap_own: own, snapshot_at: own ? a.detected_at : cam ? c.snapshot_at : null }
}
// Suggested severity: Urgent when a related cage is at Alert or an included detection has confidence of 80 percent or more.
export const suggestSeverity = (tiers, items) => (tiers.includes('alert') || items.some((i) => i.confidence_pct >= 80) ? 'urgent' : 'routine')
// Router state for the composer. Prepare report: the cage's open detections are included, Subject is Anomaly findings. An anomaly id limits it to that detection.
export function prepState(s, cageId, anomalyId) {
  const open = s.anomalies.filter((x) => x.cage_id === cageId && x.status === 'open')
  return { compose: { cage: cageId, subject: 'anomaly_findings', include: true, anomalyIds: (anomalyId ? open.filter((x) => x.id === anomalyId) : open).map((x) => x.id) } }
}
