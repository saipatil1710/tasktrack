import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus } from 'lucide-react'
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton } from '../components/ui'
import { TaskForm } from '../components/Forms'
import useResource from '../hooks/useResource'
import { useToast } from '../context/ToastContext'
import { projectsApi, tasksApi } from '../services/api'
import { formatDate, isOverdue, TASK_STATUSES } from '../utils/format'

export default function Board() {
  const tasks = useResource(tasksApi)
  const projects = useResource(projectsApi)
  const [editing, setEditing] = useState(null)
  const notify = useToast()
  const loading = tasks.loading || projects.loading
  const error = tasks.error || projects.error

  const move = async (t, s) => { try { await tasks.update(t.id, { status: s }) } catch (e) { notify(e.message, 'error') } }

  return (
    <>
      <PageHeader title="Board" description="Change a task's status with the selector on its card."
        action={<button className="btn btn-primary" disabled={!projects.items.length} onClick={() => setEditing('new')}><Plus size={16} />New task</button>} />
      {loading ? <Skeleton /> : error ? <ErrorState message={error} onRetry={() => { tasks.reload(); projects.reload() }} /> : !projects.items.length ? (
        <EmptyState title="Create a project first" text="Every task belongs to a project." action={<Link className="btn btn-primary" to="/projects">Go to projects</Link>} />
      ) : (
        <div className="board">
          {TASK_STATUSES.map((s) => {
            const col = tasks.items.filter((t) => t.status === s)
            return (
              <section key={s} className="column" aria-label={s}>
                <h2>{s} <span className="count">{col.length}</span></h2>
                {col.length === 0 && <p className="muted small">No tasks.</p>}
                {col.map((t) => (
                  <article key={t.id} className="card">
                    <div className="card-top"><b>{t.title}</b><button className="icon-btn" aria-label={`Edit ${t.title}`} onClick={() => setEditing(t)}><Pencil size={15} /></button></div>
                    <div className="muted small">{t.projects?.name}</div>
                    <div className="row between">
                      <Badge kind="pri" value={t.priority} />
                      <span className={isOverdue(t) ? 'overdue small' : 'muted small'}>{formatDate(t.due_date)}</span>
                    </div>
                    <select className="inline-select" aria-label={`Status of ${t.title}`} value={t.status} onChange={(e) => move(t, e.target.value)}>{TASK_STATUSES.map((x) => <option key={x}>{x}</option>)}</select>
                  </article>))}
              </section>)
          })}
        </div>
      )}
      {editing && <TaskForm task={editing === 'new' ? null : editing} projects={projects.items} onClose={() => setEditing(null)}
        onSave={(v) => (editing === 'new' ? tasks.create(v) : tasks.update(editing.id, v))} />}
    </>
  )
}
