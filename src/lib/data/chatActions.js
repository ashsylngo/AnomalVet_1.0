import { t } from '../../strings/en'
import { iso } from './feeding'
import { MAX, convId, convOf, lastMsg, msgsOf, unreadIn, pickReply, voice } from '../chat'
import { INCOMING_TO_FARM, INCOMING_TO_CLINIC } from './chatSeed'

// Chat actions (Phase 5). The data layer passes in the state getter, emit, notify and the random source. Nothing leaves the browser.
// A message is added to the state, then the other side is told: a bell notification and an unread marker, unless that side has the conversation open.
// A farm message to a shop gets one scripted reply after 3 to 6 seconds. A clinic message to a farm gets no reply.
export function makeChat({ get, emit, notify, rnd }) {
  const viewing = { farm: null, clinic: null }, pend = new Map()
  let mid = 0
  const ensure = (farmId, providerId) => {
    const S = get(); let c = convOf(S, farmId, providerId)
    if (!c) { const none = iso(0); c = { id: convId(farmId, providerId), farm_id: farmId, provider_id: providerId, report_id: null, last_at: null, seen_by_farm: none, seen_by_provider: none }; S.conversations.push(c) } // nothing seen yet, so the first message from the other side is unread
    return c
  }
  const add = (c, sender, name, text, simulated) => {
    const at = Math.max(Date.now(), c.last_at ? Date.parse(c.last_at) + 1 : 0) // times rise within a conversation, so "after the last time seen" is exact
    const m = { id: `m${Date.now()}-${++mid}`, conversation_id: c.id, sender, sender_name: name, text, sent_at: iso(at), simulated }
    get().messages.push(m); c.last_at = m.sent_at; return m
  }
  // A message has arrived for `to`. Only the Farm account's farm and the Rosario account's shop are signed-in sides; other conversations just keep the message.
  const arrive = (c, to, m) => {
    const S = get(), role = to === 'farm' ? 'farm' : 'clinic'
    if (viewing[role] === c.id) { c['seen_by_' + to] = m.sent_at; return }
    if (to === 'farm' ? c.farm_id !== S.farm.id : c.provider_id !== 'p1') return
    S.notifications = S.notifications.filter((n) => !(n.kind === 'chat' && n.conv === c.id && n.role === role && !n.read)) // one unread notice per conversation
    notify('chat', t.notif.chat(m.sender_name), role, c.id)
  }
  const reply = (c) => {
    if (pend.has(c.id) && pend.get(c.id) === c) return // one reply answers a burst of messages
    pend.set(c.id, c)
    setTimeout(() => {
      if (pend.get(c.id) === c) pend.delete(c.id)
      const S = get(), text = pickReply(S, c)
      if (!S.conversations.includes(c) || !text) return // the demo was reset meanwhile
      arrive(c, 'farm', add(c, 'provider', voice(S, c.provider_id), text, true)); emit()
    }, 3000 + rnd() * 3000)
  }
  const api = {
    send(farmId, providerId, side, text) {
      const S = get(), body = String(text).trim().slice(0, MAX), p = S.providers.find((x) => x.id === providerId)
      if (!body || !p) return false
      const c = ensure(farmId, providerId), m = add(c, side, side === 'farm' ? S.farm.raiser_name : p.name, body, false)
      c['seen_by_' + side] = m.sent_at // writing counts as having read what came before
      if (side === 'farm') { arrive(c, 'provider', m); reply(c) } else arrive(c, 'farm', m)
      emit(); return true
    },
    // The side has read the conversation: clear its unread marker and its chat notification.
    seen(farmId, providerId, side) {
      const S = get(), c = convOf(S, farmId, providerId), role = side === 'farm' ? 'farm' : 'clinic'
      if (!c) return
      let ch = false
      if (unreadIn(S, c, side) > 0) { c['seen_by_' + side] = lastMsg(S, c).sent_at; ch = true }
      S.notifications.forEach((n) => { if (n.kind === 'chat' && n.conv === c.id && n.role === role && !n.read) { n.read = true; ch = true } })
      if (ch) emit()
    },
    watch(role, id) { viewing[role] = id }, // the conversation this side has open, or null
    linkChat(farmId, providerId, reportId) { ensure(farmId, providerId).report_id = reportId; emit() }, // a chat opened from a report carries that report
    incomingChat(side) { // scenario: side 'farm' gets a message from Rosario, side 'provider' (the Clinic account) gets one from a client farm
      const S = get(), n = S.cinc[side]++ // each side has its own run of messages
      if (side === 'farm') { const c = ensure(S.farm.id, 'p1'); arrive(c, 'farm', add(c, 'provider', voice(S, 'p1'), INCOMING_TO_FARM[n % INCOMING_TO_FARM.length], true)) }
      else { const [fid, text] = INCOMING_TO_CLINIC[n % INCOMING_TO_CLINIC.length], cl = S.clients.find((x) => x.farm_id === fid), c = ensure(fid, 'p1'); arrive(c, 'provider', add(c, 'farm', cl ? cl.contact : fid, text, true)) }
      emit()
    },
    resume() { // a farm message saved moments before the page closed still gets its reply
      const S = get(), now = Date.now()
      S.conversations.forEach((c) => { const l = msgsOf(S, c.id).slice(-1)[0]; if (l && l.sender === 'farm' && !l.simulated && now - Date.parse(l.sent_at) < 15000) reply(c) })
    },
  }
  return api
}
