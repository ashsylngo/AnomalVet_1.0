import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { t } from '../../strings/en'
import { useStore } from '../../lib/data'
import { provOf, hasKind, vetsOf, vetState } from '../../lib/care'
import { Icon } from '../../components/icons'
import { Avatar, AvailChip, KindChips } from '../../components/ui'
import Conversation from './Conversation'

// Farm side: the conversation with one clinic or store, opened from Care & Supplies or from a sent report (#/farm/chat?with=p1). Not a tab.
export default function FarmChat() {
  const s = useStore(), nav = useNavigate(), loc = useLocation(), [sp] = useSearchParams(), p = provOf(s, sp.get('with'))
  if (!p) return <Navigate to="/farm/care" replace />
  const back = () => (loc.key !== 'default' ? nav(-1) : nav(`/farm/care/${p.id}`)) // a page opened by address has no earlier screen in the app
  return <>
    <div><button className="btn" onClick={back}><Icon n="arrowLeft" size={18} />{t.chat.back}</button></div>
    <Conversation key={p.id} farmId={s.farm.id} providerId={p.id} side="farm" head={<>
      <Avatar src={p.logo} name={p.name} size={40} />
      <div><h1>{p.name}</h1><div className="chips"><KindChips kind={p.kind} />{hasKind(p, 'clinic') && <AvailChip state={vetState(vetsOf(s, p.id))} shop={p.name} />}</div></div></>} />
  </>
}
