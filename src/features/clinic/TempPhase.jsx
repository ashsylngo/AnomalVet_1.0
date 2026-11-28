import { t } from '../../strings/en'
import { EmptyState } from '../../components/ui'
// TEMP-PHASE: stand-in for a Clinic screen, replaced when the tab is built (Clients, Inventory, Reports, Vet Profile in Phase 4, Chat in Phase 5). Visible text stays neutral.
export default function TempPhase({ tab }) {
  return <div className="card"><h1>{t.nav.clinic[tab]}</h1><EmptyState icon="clock" text={t.temp.msg} /></div>
}
