import { t } from '../../strings/en'
import { EmptyState } from '../../components/ui'
// TEMP-PHASE: stand-in for a Clinic screen. Each tab replaces this in the phase named in strings (temp.phase).
export default function TempPhase({ tab }) {
  return <div className="card"><span className="tag">{t.temp.label}</span><h1>{t.nav.clinic[tab]}</h1><EmptyState text={t.temp.msg(t.nav.clinic[tab], t.temp.phase[tab])} /></div>
}
