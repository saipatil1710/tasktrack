import { Link } from 'react-router-dom'
import { Bug, CheckSquare, Columns3, FolderKanban, ShieldCheck } from 'lucide-react'
import { Logo } from '../components/ui'
import { useAuth } from '../context/AuthContext'

const features = [
  { icon: FolderKanban, title: 'Projects', text: 'Group work by project, with dates and a status for each.' },
  { icon: CheckSquare, title: 'Tasks', text: 'Set priority and due date, search, filter, and see what is overdue.' },
  { icon: Columns3, title: 'Board', text: 'Move tasks between Pending, In Progress and Completed.' },
  { icon: Bug, title: 'Bug reports', text: 'Log bugs with a severity and follow them through to Resolved.' },
  { icon: ShieldCheck, title: 'Private by default', text: 'Database rules mean you only ever see your own data.' },
]

export default function Landing() {
  const { user } = useAuth()
  return (
    <div className="landing">
      <header className="landing-nav">
        <Logo />
        <div className="row">
          {user ? <Link className="btn btn-primary" to="/dashboard">Open dashboard</Link> : <>
            <Link className="btn btn-ghost" to="/login">Log in</Link>
            <Link className="btn btn-primary" to="/signup">Sign up</Link></>}
        </div>
      </header>
      <section className="hero">
        <h1>Tasks and bugs for your project, in one place.</h1>
        <p>TaskTrack keeps a small team's work organised: plan projects, track tasks to completion, and log bugs until they are fixed.</p>
        <div className="row">
          <Link className="btn btn-primary btn-lg" to="/signup">Create an account</Link>
          <Link className="btn btn-lg" to="/login">Log in</Link>
        </div>
      </section>
      <section className="features" aria-label="Features">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="feature"><Icon size={18} /><div><h3>{title}</h3><p>{text}</p></div></div>
        ))}
      </section>
      <footer className="landing-foot muted">Built with React, Supabase and PostgreSQL.</footer>
    </div>
  )
}
