// Pure helpers for chat. Callers pass the store state. A side is 'farm' or 'provider' (the clinic or store).
export const MAX = 500
export const convId = (farmId, providerId) => `cv-${farmId}-${providerId}`
export const convOf = (s, farmId, providerId) => s.conversations.find((c) => c.farm_id === farmId && c.provider_id === providerId)
export const msgsOf = (s, id) => s.messages.filter((m) => m.conversation_id === id)
export const lastMsg = (s, c) => { const l = msgsOf(s, c.id); return l.length ? l[l.length - 1] : null }
// Messages from the other side that this side has not seen yet.
export const unreadIn = (s, c, side) => { const seen = side === 'farm' ? c.seen_by_farm : c.seen_by_provider; return s.messages.filter((m) => m.conversation_id === c.id && m.sender !== side && m.sent_at > seen).length }
// Where a chat notification leads.
export const chatPath = (role, c) => (role === 'farm' ? `/farm/chat?with=${c.provider_id}` : `/clinic/chat?with=${c.farm_id}`)
// Who answers for a provider: its first veterinarian who is available, otherwise the shop name.
export const voice = (s, pid) => { const v = s.vets.find((x) => x.provider_id === pid && x.availability !== 'unavailable'), p = s.providers.find((x) => x.id === pid); return v ? v.name : p ? p.name : '' }
// The next scripted reply for a conversation: clinic wording for a clinic, store wording for a store, in turn.
export const pickReply = (s, c) => {
  const p = s.providers.find((x) => x.id === c.provider_id), list = s.scripted_replies.filter((r) => r.for === (p && p.kind === 'store' ? 'store' : 'clinic'))
  const n = s.messages.filter((m) => m.conversation_id === c.id && m.sender === 'provider' && m.simulated).length
  return list.length ? list[n % list.length].text : ''
}
