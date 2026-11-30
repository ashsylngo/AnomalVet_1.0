import { t } from '../strings/en'
import { agoText } from './time'
// Pure helpers for providers, veterinarians and products. Callers pass the store state.
export const provOf = (s, id) => s.providers.find((p) => p.id === id)
export const hasKind = (p, k) => p.kind === 'both' || p.kind === k
export const vetsOf = (s, pid) => s.vets.filter((v) => v.provider_id === pid)
export const vetState = (vs) => (vs.some((v) => v.availability === 'online_remote') ? 'online_remote' : vs.some((v) => v.availability === 'onsite') ? 'onsite' : 'unavailable')
export const stockOf = (i) => (i.quantity <= 0 ? 'out' : i.quantity <= i.low_at ? 'low' : 'in')
// "Updated just now" under a minute, otherwise "Updated 12 min ago". sec is the age in seconds.
export const upd = (sec) => (sec < 60 ? t.care.justNow : t.care.updated(agoText(sec)))
