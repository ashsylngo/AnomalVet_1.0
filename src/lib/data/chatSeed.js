// Chat seeds (Phase 5): the scripted replies, the one seeded conversation, and the wording of messages that arrive through the Incoming chat message scenario.
// All names are invented. Scripted wording reads as ordinary replies and never names a disease, treatment, medicine or dosage.
// Replies are for a clinic (a veterinarian answers) or a store (the counter answers).
const REPLIES = [
  ['sr1', 'clinic', 'Received your message. A veterinarian will review it.'],
  ['sr2', 'clinic', 'Thank you for the update. We have added it to the notes for the veterinarian.'],
  ['sr3', 'clinic', 'Understood. If anything changes, send us a report with a photo so we can look at it.'],
  ['sr4', 'clinic', 'Noted. We will reply here once a veterinarian has looked at it.'],
  ['sr5', 'store', 'Thanks for your message. We will check and reply here shortly.'],
  ['sr6', 'store', 'Received. You can see the current stock list under Products on our page.'],
  ['sr7', 'store', 'Noted. Our counter is open during the hours listed on our page.'],
]
// Scenario: a message from Rosario to the Farm account, one after the other.
export const INCOMING_TO_FARM = [
  'Good day. We received your last report. A veterinarian will reply here once they have looked at it.',
  'Please attach a photo to your next report if you can. It helps the veterinarian.',
  'Thank you for the update. We have added it to your file.',
  'Our veterinarians are reachable here during opening hours.',
]
// Scenario: a message from a client farm to the Clinic account (farm id, text), one after the other.
export const INCOMING_TO_CLINIC = [
  ['f2', 'Good afternoon. Can a veterinarian look at cage C1? Two pigs are eating less than usual.'],
  ['f3', 'Hello. Is a veterinarian available for a farm visit this week?'],
  ['f1', 'Thank you for your reply. I will send a photo of cage C2 later today.'],
  ['f2', 'Do you have antiseptic spray in stock this week?'],
]
export function chatSeed({ now, HR, iso }) {
  const at = (ago) => iso(now - ago)
  const messages = [
    ['m1', 'farm', 'Juan Dela Cruz', 'Good morning. Is a veterinarian available for a farm visit this week?', 31 * HR],
    ['m2', 'provider', 'Dr. Elena Reyes', 'Good morning, Juan. Our veterinarians are reachable here and at the shop during opening hours. Send a report if you see anything unusual.', 30.5 * HR],
    ['m3', 'farm', 'Juan Dela Cruz', 'Thank you. I will send a report if I notice anything in the cages.', 30 * HR],
  ].map(([id, sender, sender_name, text, ago]) => ({ id, conversation_id: 'cv-f1-p1', sender, sender_name, text, sent_at: at(ago), simulated: false }))
  // Others start empty: a conversation is created when the first message is sent. All read on both sides.
  const conversations = [{ id: 'cv-f1-p1', farm_id: 'f1', provider_id: 'p1', report_id: null, last_at: at(30 * HR), seen_by_farm: at(30 * HR), seen_by_provider: at(30 * HR) }]
  return { conversations, messages, replies: REPLIES.map(([id, kind, text]) => ({ id, for: kind, text })) }
}
