import { useNavigate } from 'react-router-dom'
import { t } from '../strings/en'
import { useStore, actions } from '../lib/data'
import { landing } from '../lib/roles'
import { Banner, Icon, Logo } from '../components/ui'

export default function RoleChooser() {
  const s = useStore(), nav = useNavigate()
  const pick = (r) => { actions.setRole(r); nav(landing(r), { replace: true }) }
  return <div className="chooser">
    <Banner />
    <div className="chooser-in">
      <div className="chooser-logo"><Logo kind="logo" /></div>
      <h1>{t.chooser.title}</h1>
      <div className="rolecards">{['farm', 'clinic'].map((r) => <button key={r} className="rolecard" onClick={() => pick(r)}>
        <Icon n={r === 'farm' ? 'cages' : 'care'} size={36} /><b>{t.roles[r]}</b><span>{t.chooser[r]}</span>
        {s.role === r && <span className="tag"><Icon n="check" size={16} /> {t.chooser.current}</span>}</button>)}</div>
      <p className="sub">{t.chooser.note}</p>
    </div></div>
}
