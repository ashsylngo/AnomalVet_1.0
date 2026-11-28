import { t } from '../../../strings/en'
import { useStore } from '../../../lib/data'
import { Icon } from '../../../components/icons'
const Row = ({ i, k, v }) => <p className="inforow"><Icon n={i} size={18} /><span><span className="cap">{k}</span><br />{v}</span></p>
export default function Care() {
  const s = useStore(), v = s.vets[0], st = s.stores[0]
  return <>
    <h1>{t.care.title}</h1>
    <div className="cols2">
      <div className="card"><h2>{t.care.clinic}: {v.clinic_name}</h2><Row i="care" k={t.care.vet} v={v.name} /><Row i="pin" k={t.care.addr} v={v.address} /><Row i="phone" k={t.care.phone} v={v.phone} /><Row i="clock" k={t.care.hours} v={v.hours} /><Row i="report" k={t.care.services} v={v.services} /><p className="cap">{t.care.emergency}</p></div>
      <div className="card"><h2>{t.care.store}: {st.name}</h2><Row i="pin" k={t.care.addr} v={st.address} /><Row i="phone" k={t.care.phone} v={st.phone} /><Row i="clock" k={t.care.hours} v={st.hours} /><Row i="package" k={t.care.carries} v={st.carries} /></div>
    </div>
  </>
}
