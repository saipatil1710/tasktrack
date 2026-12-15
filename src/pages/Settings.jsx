import { useState } from 'react'
import { Field, PageHeader } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { profileApi } from '../services/api'
import { supabase } from '../lib/supabase'
import { formatDate } from '../utils/format'

export default function Settings() {
  const { user, signOut } = useAuth()
  const [name, setName] = useState(user.user_metadata?.full_name || '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const notify = useToast()

  const save = async (e) => {
    e.preventDefault()
    if (!name.trim()) return setError('Enter your name.')
    setError(''); setBusy(true)
    try {
      await profileApi.update(user.id, { full_name: name.trim() })
      await supabase.auth.updateUser({ data: { full_name: name.trim() } })
      notify('Profile saved')
    } catch (err) { setError(err.message) }
    setBusy(false)
  }

  return (
    <>
      <PageHeader title="Settings" description="Your profile and account." />
      <form className="panel narrow" onSubmit={save} noValidate>
        <h2>Profile</h2>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <Field label="Full name"><input value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Email"><input value={user.email} readOnly /></Field>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
      </form>
      <section className="panel narrow">
        <h2>Account</h2>
        <dl className="meta stack"><div><dt>Member since</dt><dd>{formatDate(user.created_at)}</dd></div></dl>
        <button className="btn" onClick={signOut}>Log out</button>
      </section>
    </>
  )
}
