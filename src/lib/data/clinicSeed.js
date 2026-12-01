import { t } from '../../strings/en'

// Clinic-side seeds (Phase 4): the client farms of Rosario, past reports from the two other client farms,
// the wording of reports that arrive through the Incoming report scenario, and the clinic's notifications.
// All names are invented. Report wording describes what the farm saw and asks a question. It never names a disease, treatment or dosage.
const FARMS = { f2: 'Ramon Cabrera, Sunridge Farm', f3: 'Lita Mendoza, Lakeshore Hog Farm' }
// A detection as written into a report: a frozen copy (same shape as reportItem in src/lib/report.js), with no photo.
const fa = (id, kind, cage, pig, conf, ago, now, iso, MIN) => ({ id, kind, cage_id: cage.toLowerCase(), cage, detected_at: iso(now - ago * MIN), pig, confidence_pct: conf, note: '', snapshot: null, snap_own: false, snapshot_at: null })
const mk = (id, created, fid, st, stext, sev, body, cage, anoms, attachments, read) => ({ id, created_at: created, farm_id: fid, from_name: FARMS[fid], subject_type: st, subject_text: stext, severity: sev, body, cage_id: cage, anomaly_ids: anoms.map((a) => a.id), anomalies: anoms, attachments, read_by_provider: read })

export function clinicSeed({ now, HR, MIN, iso }) {
  const clients = [
    { id: 'cl1', provider_id: 'p1', name: 'Myrna Saylongo Piggery', contact: 'Juan Dela Cruz', email: 'hello@saylongo.example', phone: '0900 000 0010', farm_id: 'f1', logo: 'farm-riverbend.svg', cages: 3 },
    { id: 'cl2', provider_id: 'p1', name: 'Sunridge Farm', contact: 'Ramon Cabrera', email: 'hello@sunridge.example', phone: '0900 000 0011', farm_id: 'f2', logo: 'farm-sunridge.svg', cages: 4 },
    { id: 'cl3', provider_id: 'p1', name: 'Lakeshore Hog Farm', contact: 'Lita Mendoza', email: 'hello@lakeshore.example', phone: '0900 000 0012', farm_id: 'f3', logo: 'farm-lakeshore.svg', cages: 2 },
  ]
  const at = (h) => iso(now - h * HR)
  const reports = [
    mk('r7', at(3), 'f2', 'anomaly_findings', '', 'routine', 'Two pigs in cage C1 ate less than usual at the morning feeding and are staying near the wall. Please have a veterinarian look when possible.', 'c1', [fa('r7-a1', 'inactive', 'C1', 'PIG-C1-04', 74, 200, now, iso, MIN)], [{ name: 'c1-morning.jpg', type: 'image/jpeg', size: 241664 }], false),
    mk('r8', at(26), 'f3', 'medicine_availability', '', 'routine', 'Do you have antiseptic spray and disposable gloves in stock this week? Please tell us when they can be picked up.', null, [], [], true),
    mk('r9', at(70), 'f2', 'others', 'Pigs apart from the group in cage C3', 'routine', 'Some pigs in cage C3 have been keeping apart from the group since yesterday afternoon. Please let us know when a veterinarian can look.', 'c3', [], [], true),
  ]
  const recipients = reports.map((r) => ({ id: `${r.id}-p1`, report_id: r.id, provider_id: 'p1', status: 'delivered', updated_at: iso(Date.parse(r.created_at) + 4000) }))
  const notifications = [
    { id: 'nc1', role: 'clinic', kind: 'report_in', text: t.notif.reportIn('Group huddled in cage C3', 'Myrna Saylongo Piggery'), created_at: at(120), read: true },
    { id: 'nc2', role: 'clinic', kind: 'avail', text: t.notif.availSet('Dr. Marco Villanueva', t.care.avail.onsite('Rosario Veterinary Clinic')), created_at: iso(now - 125 * MIN), read: true },
  ]
  return { clients, reports, recipients, notifications }
}

// Reports that arrive through the Incoming report scenario, one after the other.
const INCOMING = [
  ['f2', 'anomaly_findings', '', 'routine', 'Several pigs in cage C2 are less active than usual this morning. Please have a veterinarian look when possible.', 'c2', ['inactive', 'C2', 'PIG-C2-06', 72]],
  ['f3', 'medicine_availability', '', 'routine', 'Do you have vitamin and mineral premix in stock? Please tell us when it can be picked up.', null, null],
  ['f2', 'others', 'Pigs keeping apart in cage C1', 'urgent', 'A few pigs in cage C1 have been keeping apart from the group since this morning. Please let us know when a veterinarian can look.', 'c1', null],
  ['f3', 'anomaly_findings', '', 'urgent', 'Repeated coughing sounds in cage C2 since last night. Please have a veterinarian look as soon as possible.', 'c2', ['coughing', 'C2', null, 82]],
]
export function makeIncoming(n, { now, MIN, iso }) {
  const [fid, st, stext, sev, body, cage, d] = INCOMING[n % INCOMING.length], id = `r${now}i`
  const anoms = d ? [fa(`${id}-a1`, d[0], d[1], d[2], d[3], 20, now, iso, MIN)] : []
  const report = mk(id, iso(now), fid, st, stext, sev, body, cage, anoms, [], false)
  return { report, recipient: { id: `${id}-p1`, report_id: id, provider_id: 'p1', status: 'delivered', updated_at: iso(now) } }
}
