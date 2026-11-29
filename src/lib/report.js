import { t } from '../strings/en'
import { agoText, fmtTime } from './time'
export const compose = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (_, k) => (k in v ? v[k] : ''))
// v = { activity, cough, feedEnded (ms or null) }. Camera signals only.
export const readingsText = (v, ageS) => `${t.report.rd.activity} ${v.activity}, ${t.report.rd.cough} ${v.cough}${v.feedEnded ? `, ${t.report.rd.feed} ${fmtTime(v.feedEnded)}` : ''} (${agoText(ageS)})`
const KIND_SIGN = { bruise: 'skin', wound: 'skin', inactive: 'low_activity', no_eating: 'not_eating', coughing: 'coughing', other: 'other' }
export function prepState(s, cageId, anomalyId) {
  const a = s.anomalies.find((x) => x.cage_id === cageId && x.status === 'open' && (!anomalyId || x.id === anomalyId))
  return a ? { cage: cageId, pig: a.pig_id || '', sign: KIND_SIGN[a.kind], details: a.note } : { cage: cageId }
}
