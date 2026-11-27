import { t } from '../../../strings/en'
import { useStore } from '../../../lib/data'
const Row = ({ k, v }) => <p style={{ margin: '0 0 8px' }}><b>{k}:</b> {v}</p>
export default function Care() {
  const s = useStore(), v = s.vets[0], st = s.stores[0]
  return <>
    <div className="cols2">
      <div className="card"><h2>{t.care.clinic}</h2><Row k={t.care.name} v={v.clinic_name} /><Row k={t.care.vet} v={v.name} /><Row k={t.care.addr} v={v.address} /><Row k={t.care.phone} v={v.phone} /><Row k={t.care.hours} v={v.hours} /><Row k={t.care.services} v={v.services} /><p className="cap">{t.care.emergency}</p></div>
      <div className="card"><h2>{t.care.store}</h2><Row k={t.care.name} v={st.name} /><Row k={t.care.addr} v={st.address} /><Row k={t.care.phone} v={st.phone} /><Row k={t.care.hours} v={st.hours} /><Row k={t.care.carries} v={st.carries} /></div>
    </div>
    <p className="cap">{t.care.note}</p>
  </>
}
