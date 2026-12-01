import { Link } from 'react-router-dom'
import { t } from '../../../strings/en'
import { vetsOf, hasKind } from '../../../lib/care'
import { convOf, unreadIn } from '../../../lib/chat'
import { Icon } from '../../../components/icons'
import { Avatar, AvailChip, KindChips } from '../../../components/ui'

export const InfoRow = ({ i, k, v }) => <div className="inforow"><Icon n={i} size={18} /><div><span className="cap">{k}</span><div>{v}</div></div></div>
// Provider card: logo, name, kind chips, hours, address, services, email, phone (plain text), veterinarian availability and View.
export default function ProviderCard({ p, s, tab, showVets }) {
  const vs = vetsOf(s, p.id), on = vs.filter((v) => v.availability !== 'unavailable'), cv = convOf(s, s.farm.id, p.id), un = cv ? unreadIn(s, cv, 'farm') : 0
  return <article className="card pcard" aria-label={p.name}>
    <div className="pc-head"><Avatar src={p.logo} name={p.name} size={40} /><div><h3>{p.name}</h3><div className="chips"><KindChips kind={p.kind} /></div></div></div>
    <div>
      <InfoRow i="clock" k={t.care.hours} v={p.hours} /><InfoRow i="pin" k={t.care.addr} v={p.address} />
      <InfoRow i="report" k={t.care.services} v={p.services.map((x) => x.name).join(', ')} />
      <InfoRow i="mail" k={t.care.email} v={p.email} /><InfoRow i="phone" k={t.care.phone} v={p.phone} />
    </div>
    {showVets && hasKind(p, 'clinic') && <div className="vet-sum"><b>{t.care.vets}</b>
      {on.length === 0 ? <span className="vet-line"><span>{t.care.noVet}</span><AvailChip state="unavailable" /></span>
        : on.map((v) => <span className="vet-line" key={v.id}><span>{v.name}</span><AvailChip state={v.availability} shop={v.shop_name} /></span>)}</div>}
    {un > 0 && <div className="chips"><span className="chip new"><Icon n="chat" size={16} />{t.chat.unreadMsg(un)}</span></div>}
    <div className="pc-foot"><Link className="btn primary" to={`/farm/care/${p.id}?tab=${tab}`} aria-label={t.care.viewAria(p.name)}>{t.care.view}</Link></div>
  </article>
}
