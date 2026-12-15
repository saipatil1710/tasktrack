import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Field, Logo } from '../components/ui'
import { useAuth } from '../context/AuthContext'

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup'
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (isSignup && !form.name.trim()) errs.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email address.'
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters.'
    setErrors(errs); setServerError(''); setInfo('')
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      if (isSignup) {
        const data = await signUp(form.name.trim(), form.email, form.password)
        if (data.session) navigate('/dashboard')
        else setInfo('Account created. Check your email to confirm your address, then log in.')
      } else {
        await signIn(form.email, form.password)
        navigate('/dashboard')
      }
    } catch (err) { setServerError(err.message) } finally { setBusy(false) }
  }

  return (
    <div className="center-screen">
      <form className="auth-card" onSubmit={submit} noValidate>
        <Link to="/"><Logo /></Link>
        <h1>{isSignup ? 'Create your account' : 'Log in'}</h1>
        {serverError && <div className="alert alert-error" role="alert">{serverError}</div>}
        {info && <div className="alert alert-info" role="status">{info}</div>}
        {isSignup && <Field label="Full name" error={errors.name}><input value={form.name} onChange={set('name')} autoComplete="name" /></Field>}
        <Field label="Email" error={errors.email}><input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></Field>
        <Field label="Password" error={errors.password}><input type="password" value={form.password} onChange={set('password')} autoComplete={isSignup ? 'new-password' : 'current-password'} /></Field>
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}</button>
        <p className="muted small">{isSignup ? <>Already have an account? <Link to="/login">Log in</Link></> : <>New to TaskTrack? <Link to="/signup">Create an account</Link></>}</p>
      </form>
    </div>
  )
}
