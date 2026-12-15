import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton } from '../components/ui'
import useResource from '../hooks/useResource'
import { bugsApi, projectsApi, tasksApi } from '../services/api'
import { formatDate, isOverdue } from '../utils/format'

export default function ProjectDetail() {
  const { id } = useParams()
  const projects = useResource(projectsApi)
  const tasks = useResource(tasksApi)
  const bugs = useResource(bugsApi)

  if (projects.loading || tasks.loading || bugs.loading) return <Skeleton rows={5} />
  const error = projects.error || tasks.error || bugs.error
  if (error) return <ErrorState message={error} />
  const project = projects.items.find((p) => p.id === id)
  if (!project) return <EmptyState title="Project not found" text="It may have been deleted." action={<Link className="btn" to="/projects">Back to projects</Link>} />

  const pt = tasks.items.filter((t) => t.project_id === id)
  const pb = bugs.items.filter((b) => b.project_id === id)
  const done = pt.filter((t) => t.status === 'Completed').length

  return (
    <>
      <Link to="/projects" className="back"><ArrowLeft size={15} />Projects</Link>
      <PageHeader title={project.name} description={project.description || 'No description.'} action={<Badge kind="proj" value={project.status} />} />
      <dl className="meta">
        <div><dt>Start</dt><dd>{formatDate(project.start_date)}</dd></div>
        <div><dt>End</dt><dd>{formatDate(project.end_date)}</dd></div>
        <div><dt>Tasks completed</dt><dd>{done} of {pt.length}</dd></div>
        <div><dt>Bug reports</dt><dd>{pb.length}</dd></div>
      </dl>
      <div className="grid-2 gap">
        <section className="panel"><h2>Tasks</h2>
          {pt.length === 0 ? <p className="muted">No tasks in this project. Add one from the <Link to="/tasks">Tasks</Link> page.</p> :
            <ul className="list">{pt.map((t) => <li key={t.id}><div><b>{t.title}</b><div className={isOverdue(t) ? 'overdue small' : 'muted small'}>{formatDate(t.due_date)}{isOverdue(t) && ' · Overdue'}</div></div><Badge kind="status" value={t.status} /></li>)}</ul>}
        </section>
        <section className="panel"><h2>Bug reports</h2>
          {pb.length === 0 ? <p className="muted">No bugs reported. Report one from the <Link to="/bugs">Bug reports</Link> page.</p> :
            <ul className="list">{pb.map((b) => <li key={b.id}><b>{b.title}</b><span className="row"><Badge kind="sev" value={b.severity} /><Badge kind="bug" value={b.status} /></span></li>)}</ul>}
        </section>
      </div>
    </>
  )
}
