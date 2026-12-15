import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Badge, ConfirmDialog, EmptyState, ErrorState, PageHeader, Skeleton } from '../components/ui'
import { ProjectForm } from '../components/Forms'
import useResource from '../hooks/useResource'
import { useToast } from '../context/ToastContext'
import { projectsApi } from '../services/api'
import { formatDate } from '../utils/format'

export default function Projects() {
  const { items, loading, error, reload, create, update, remove } = useResource(projectsApi)
  const [editing, setEditing] = useState(null) // null | 'new' | project
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const notify = useToast()

  const confirmDelete = async () => {
    setBusy(true)
    try { await remove(deleting.id); notify('Project deleted') } catch (e) { notify(e.message, 'error') }
    setBusy(false); setDeleting(null)
  }

  return (
    <>
      <PageHeader title="Projects" description="Each project holds its own tasks and bug reports."
        action={<button className="btn btn-primary" onClick={() => setEditing('new')}><Plus size={16} />New project</button>} />
      {loading ? <Skeleton /> : error ? <ErrorState message={error} onRetry={reload} /> : items.length === 0 ? (
        <EmptyState title="No projects yet" text="Create your first project to start adding tasks and bugs." action={<button className="btn btn-primary" onClick={() => setEditing('new')}>New project</button>} />
      ) : (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Name</th><th>Status</th><th>Start</th><th>End</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{items.map((p) => (
            <tr key={p.id}>
              <td data-label="Name"><Link to={`/projects/${p.id}`}><b>{p.name}</b></Link>{p.description && <div className="muted small clamp">{p.description}</div>}</td>
              <td data-label="Status"><Badge kind="proj" value={p.status} /></td>
              <td data-label="Start">{formatDate(p.start_date)}</td>
              <td data-label="End">{formatDate(p.end_date)}</td>
              <td className="actions">
                <button className="icon-btn" aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)}><Pencil size={16} /></button>
                <button className="icon-btn" aria-label={`Delete ${p.name}`} onClick={() => setDeleting(p)}><Trash2 size={16} /></button>
              </td>
            </tr>))}</tbody>
        </table></div>
      )}
      {editing && <ProjectForm project={editing === 'new' ? null : editing} onClose={() => setEditing(null)}
        onSave={(v) => (editing === 'new' ? create(v) : update(editing.id, v))} />}
      {deleting && <ConfirmDialog title="Delete project" busy={busy} onCancel={() => setDeleting(null)} onConfirm={confirmDelete}
        message={`Delete "${deleting.name}"? Its tasks and bug reports will be deleted too. This cannot be undone.`} />}
    </>
  )
}
