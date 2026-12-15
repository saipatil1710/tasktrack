import { Link } from 'react-router-dom'
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton } from '../components/ui'
import useResource from '../hooks/useResource'
import { bugsApi, projectsApi, tasksApi } from '../services/api'
import { formatDate, isOverdue, TASK_STATUSES } from '../utils/format'

export default function Dashboard() {
  const projects = useResource(projectsApi)
  const tasks = useResource(tasksApi)
  const bugs = useResource(bugsApi)
  const loading = projects.loading || tasks.loading || bugs.loading
  const error = projects.error || tasks.error || bugs.error

  if (loading) return <><PageHeader title="Dashboard" /><Skeleton rows={6} /></>
  if (error) return <><PageHeader title="Dashboard" /><ErrorState message={error} onRetry={() => { projects.reload(); tasks.reload(); bugs.reload() }} /></>

  const count = (s) => tasks.items.filter((t) => t.status === s).length
  const openBugs = bugs.items.filter((b) => b.status !== 'Resolved')
  const kpis = [
    ['Projects', projects.items.length], ['Tasks', tasks.items.length], ['Pending', count('Pending')],
    ['In progress', count('In Progress')], ['Completed', count('Completed')], ['Open bugs', bugs.items.filter((b) => b.status === 'Open').length],
  ]
  const upcoming = tasks.items.filter((t) => t.status !== 'Completed' && t.due_date).sort((a, b) => a.due_date.localeCompare(b.due_date)).slice(0, 5)
  const total = tasks.items.length

  return (
    <>
      <PageHeader title="Dashboard" description="Where your projects, tasks and bugs stand right now." />
      {!projects.items.length ? (
        <EmptyState title="No projects yet" text="Create a project first. Tasks and bug reports belong to a project." action={<Link className="btn btn-primary" to="/projects">Go to projects</Link>} />
      ) : (<>
        <div className="kpis">{kpis.map(([l, n]) => <div key={l} className="kpi"><span className="kpi-n">{n}</span><span className="muted">{l}</span></div>)}</div>

        <section className="panel">
          <h2>Task status</h2>
          {total === 0 ? <p className="muted">No tasks yet.</p> : (<>
            <div className="statusbar" role="img" aria-label={TASK_STATUSES.map((s) => `${s}: ${count(s)}`).join(', ')}>
              {TASK_STATUSES.map((s) => count(s) > 0 && <div key={s} className={`seg seg-${s.toLowerCase().replace(' ', '-')}`} style={{ width: `${(count(s) / total) * 100}%` }} />)}
            </div>
            <ul className="legend">{TASK_STATUSES.map((s) => <li key={s}><i className={`dot seg-${s.toLowerCase().replace(' ', '-')}`} />{s} <b>{count(s)}</b></li>)}</ul>
          </>)}
        </section>

        <div className="grid-2 gap">
          <section className="panel">
            <h2>Recent tasks</h2>
            {tasks.items.length === 0 ? <p className="muted">No tasks yet.</p> : (
              <ul className="list">{tasks.items.slice(0, 5).map((t) => (
                <li key={t.id}><div><b>{t.title}</b><div className="muted small">{t.projects?.name}</div></div><Badge kind="status" value={t.status} /></li>))}</ul>)}
          </section>
          <section className="panel">
            <h2>Upcoming deadlines</h2>
            {upcoming.length === 0 ? <p className="muted">No open tasks with a due date.</p> : (
              <ul className="list">{upcoming.map((t) => (
                <li key={t.id}><div><b>{t.title}</b><div className="muted small">{t.projects?.name}</div></div>
                  <span className={isOverdue(t) ? 'overdue small' : 'muted small'}>{isOverdue(t) ? 'Overdue · ' : ''}{formatDate(t.due_date)}</span></li>))}</ul>)}
          </section>
        </div>

        <section className="panel">
          <h2>Recent bug reports <span className="muted small">({openBugs.length} unresolved)</span></h2>
          {bugs.items.length === 0 ? <p className="muted">No bug reports yet.</p> : (
            <ul className="list">{bugs.items.slice(0, 5).map((b) => (
              <li key={b.id}><div><b>{b.title}</b><div className="muted small">{b.projects?.name} · {formatDate(b.created_at)}</div></div>
                <span className="row"><Badge kind="sev" value={b.severity} /><Badge kind="bug" value={b.status} /></span></li>))}</ul>)}
        </section>
      </>)}
    </>
  )
}
