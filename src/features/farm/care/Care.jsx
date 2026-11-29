import { t } from '../../../strings/en'
import { useStore } from '../../../lib/data'
import { hasKind } from '../../../lib/care'
import { EmptyState } from '../../../components/ui'
import { Icon } from '../../../components/icons'
import ProviderCard from './ProviderCard'

// Care & Supplies: Clinics and Stores. A combined provider appears in both sections.
export default function Care() {
  const s = useStore()
  if (!s.providers.length) return <><h1>{t.care.title}</h1><EmptyState icon="care" text={t.care.empty} /></>
  const sec = (kind, title, icon) => { const list = s.providers.filter((p) => hasKind(p, kind)); return list.length > 0 && <section aria-labelledby={`cs-${kind}`}>
    <h2 id={`cs-${kind}`} className="ico-h sec-h"><Icon n={icon} size={20} />{title}</h2>
    <div className="cards">{list.map((p) => <ProviderCard key={p.id} p={p} s={s} tab={kind} showVets={kind === 'clinic'} />)}</div></section> }
  return <><h1>{t.care.title}</h1>{sec('clinic', t.care.clinics, 'care')}{sec('store', t.care.stores, 'store')}</>
}
