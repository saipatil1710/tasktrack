import { useMemo, useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { Badge, ConfirmDialog, EmptyState, ErrorState, PageHeader, Skeleton } from '../components/ui'
import { TaskForm } from '../components/Forms'
import useResource from '../hooks/useResource'
import { useToast } from '../context/ToastContext'
import { projectsApi, tasksApi } from '../services/api'
import { formatDate, isOverdue, PRIORITIES, TASK_STATUSES } from '../utils/format'
import { Link } from 'react-router-dom'

export default function Tasks() {
  const tasks = useResource(tasksApi)
  const projects = useResource(projectsApi)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('All')
  const [priority, setPriority] = useState('All')
  const [sortAsc, setSortAsc] = useState(true)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const notify = useToast()

  const visible = useMemo(() => {
    const list = tasks.items.filter((t) =>
      (status === 'All' || t.status === status) && (priority === 'All' || t.priority === priority) &&
      (t.title + ' ' + t.description).toLowerCase().includes(q.toLowerCase()))
    // Tasks without a due date always sort last
    return list.sort((a, b) => {
      if (!a.due_date) return 1
      if (!b.due_date) return -1
      return sortAsc ? a.due_date.localeCompare(b.due_date) : b.due_date.localeCompare(a.due_date)
    })
  }, [tasks.items, q, status, priority, sortAsc])

  const changeStatus = async (t, s) => {
    try { await tasks.update(t.id, { status: s }) } catch (e) { notify(e.message, 'error') }
  }
  const confirmDelete = async () => {
    setBusy(true)
    try { await tasks.remove(deleting.id); notify('Task deleted') } catch (e) { notify(e.message, 'error') }
    setBusy(false); setDeleting(null)
  }
  const loading = tasks.loading || projects.loading
  const error = tasks.error || projects.error
  const noProjects = !loading && !error && projects.items.length === 0

  return (
    <>
      <PageHeader title="Tasks" description="Search, filter and update everything you are working on."
        action={<button className="btn btn-primary" disabled={noProjects} onClick={() => setEditing('new')}><Plus size={16} />New task</button>} />
      {loading ? <Skeleton /> : error ? <ErrorState message={error} onRetry={() => { tasks.reload(); projects.reload() }} /> : noProjects ? (
        <EmptyState title="Create a project first" text="Every task belongs to a project." action={<Link className="btn btn-primary" to="/projects">Go to projects</Link>} />
      ) : (<>
        <div className="toolbar">
          <label className="search"><Search size={16} /><input type="search" placeholder="Search tasks" aria-label="Search tasks" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>{['All', ...TASK_STATUSES].map((s) => <option key={s} value={s}>{s === 'All' ? 'All statuses' : s}</option>)}</select>
          <select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)}>{['All', ...PRIORITIES].map((s) => <option key={s} value={s}>{s === 'All' ? 'All priorities' : s}</option>)}</select>
          <button className="btn" onClick={() => setSortAsc(!sortAsc)}>Due date: {sortAsc ? 'earliest first' : 'latest first'}</button>
        </div>
        {tasks.items.length === 0 ? (
          <EmptyState title="No tasks yet" text="Add your first task to start tracking progress." action={<button className="btn btn-primary" onClick={() => setEditing('new')}>New task</button>} />
        ) : visible.length === 0 ? (
          <EmptyState title="No matching tasks" text="Try a different search or clear the filters." />
        ) : (
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Task</th><th>Project</th><th>Priority</th><th>Status</th><th>Due</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>{visible.map((t) => (
              <tr key={t.id}>
                <td data-label="Task"><b>{t.title}</b>{t.description && <div className="muted small clamp">{t.description}</div>}</td>
                <td data-label="Project">{t.projects?.name}</td>
                <td data-label="Priority"><Badge kind="pri" value={t.priority} /></td>
                <td data-label="Status">
                  <select className="inline-select" aria-label={`Status of ${t.title}`} value={t.status} onChange={(e) => changeStatus(t, e.target.value)}>{TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                </td>
                <td data-label="Due" className={isOverdue(t) ? 'overdue' : ''}>{formatDate(t.due_date)}{isOverdue(t) && <div className="small">Overdue</div>}</td>
                <td className="actions">
                  <button className="icon-btn" aria-label={`Edit ${t.title}`} onClick={() => setEditing(t)}><Pencil size={16} /></button>
                  <button className="icon-btn" aria-label={`Delete ${t.title}`} onClick={() => setDeleting(t)}><Trash2 size={16} /></button>
                </td>
              </tr>))}</tbody>
          </table></div>
        )}
      </>)}
      {editing && <TaskForm task={editing === 'new' ? null : editing} projects={projects.items} onClose={() => setEditing(null)}
        onSave={(v) => (editing === 'new' ? tasks.create(v) : tasks.update(editing.id, v))} />}
      {deleting && <ConfirmDialog title="Delete task" busy={busy} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} message={`Delete "${deleting.title}"? This cannot be undone.`} />}
    </>
  )
}
