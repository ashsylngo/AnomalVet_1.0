import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { t } from '../strings/en'
import { useStore, actions, me } from '../lib/data'
import { landing } from '../lib/roles'
import { GearButton, Logo } from '../components/ui'

// Demo sign-in: either account email with any non-empty password. Not real authentication.
export default function SignIn({ onTools }) {
  const s = useStore(), [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState(''), a = me(s)
  if (a) return <Navigate to={landing(a.role)} replace />
  const submit = (e) => { e.preventDefault(); if (!email.trim() || !pw) return setErr(t.signin.missing); if (!actions.signIn(email, pw)) setErr(t.signin.notFound) }
  return <div className="auth">
    <form className="auth-card" onSubmit={submit} noValidate>
      <div className="auth-logo"><Logo kind="logo" /></div>
      <h1>{t.signin.title}</h1><p className="sub">{t.signin.sub}</p>
      <div className="field"><label htmlFor="si-e">{t.signin.email}</label><input id="si-e" type="email" autoComplete="username" value={email} onChange={(e) => { setEmail(e.target.value); setErr('') }} /></div>
      <div className="field"><label htmlFor="si-p">{t.signin.password}</label><input id="si-p" type="password" autoComplete="current-password" value={pw} onChange={(e) => { setPw(e.target.value); setErr('') }} /></div>
      {err && <p className="form-err" role="alert">{err}</p>}
      <button className="btn primary wide" type="submit">{t.signin.submit}</button>
    </form>
    {onTools && <GearButton className="gear-free" onClick={onTools} />}
  </div>
}
