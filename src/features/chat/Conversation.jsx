import { Fragment, useEffect, useRef, useState } from 'react'
import { t } from '../../strings/en'
import { useStore, actions } from '../../lib/data'
import { fmtTime, fmtDM, sameDay, dayWord } from '../../lib/time'
import { subjectOf } from '../../lib/report'
import { MAX, convId, convOf, msgsOf, unreadIn } from '../../lib/chat'
import { Icon } from '../../components/icons'
import { EmptyState } from '../../components/ui'

// One conversation, used by both accounts. side is 'farm' (the raiser) or 'provider' (the clinic or store). head is the header content.
// Messages are plain text: they are rendered as text, never as HTML. Enter sends, Shift+Enter starts a new line.
// Mount it with a key per conversation, so the "new messages" divider is worked out once, when the conversation is opened.
export default function Conversation({ farmId, providerId, side, head }) {
  const s = useStore(), c = convOf(s, farmId, providerId), id = convId(farmId, providerId), role = side === 'farm' ? 'farm' : 'clinic'
  const list = c ? msgsOf(s, c.id) : [], unread = c ? unreadIn(s, c, side) : 0, rep = c && c.report_id ? s.reports.find((r) => r.id === c.report_id) : null
  const [text, setText] = useState(''), box = useRef(null), mark = useRef(unread > 0 ? { at: c['seen_by_' + side], n: unread } : null), now = Date.now()
  useEffect(() => { actions.watch(role, id); return () => actions.watch(role, null) }, [role, id])
  useEffect(() => { if (unread > 0) actions.seen(farmId, providerId, side) }, [unread, farmId, providerId, side])
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight }, [list.length, id])
  const go = () => { if (actions.send(farmId, providerId, side, text)) setText('') }
  const firstNew = mark.current ? list.findIndex((m) => m.sender !== side && m.sent_at > mark.current.at) : -1
  return <section className="card chat" aria-label={t.chat.log}>
    <div className="chat-head">{head}</div>
    {rep && <div><span className="chip plain wrap"><Icon n="report" size={16} />{t.chat.about(subjectOf(rep), fmtDM(Date.parse(rep.created_at)))}</span></div>}
    <ul className="msgs" ref={box} role="log" aria-live="polite" aria-label={t.chat.log}>
      {list.length === 0 && <li className="msgs-empty"><EmptyState icon="chat" text={t.chat.noMsgs} /></li>}
      {list.map((m, i) => { const at = Date.parse(m.sent_at), prev = list[i - 1], mine = m.sender === side
        return <Fragment key={m.id}>
          {(!prev || !sameDay(at, Date.parse(prev.sent_at))) && <li className="msg-sep">{dayWord(at, now)}</li>}
          {i === firstNew && <li className="msg-new"><Icon n="mail" size={14} />{t.chat.unreadMsg(mark.current.n)}</li>}
          <li className={`msg ${mine ? 'mine' : 'theirs'}`}><span className="who">{mine ? t.chat.you : m.sender_name}</span><p>{m.text}</p><span className="cap">{fmtTime(at)}</span></li>
        </Fragment> })}
    </ul>
    <form className="chat-form" onSubmit={(e) => { e.preventDefault(); go() }}>
      <textarea rows={2} maxLength={MAX} value={text} aria-label={t.chat.write} placeholder={t.chat.write} onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); go() } }} />
      <button className="btn primary" type="submit" disabled={!text.trim()}><Icon n="send" size={18} />{t.chat.send}</button>
      <span className="cap count">{t.chat.count(text.length, MAX)}</span>
    </form>
  </section>
}
