import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Badge, ConfirmDialog, EmptyState, ErrorState, PageHeader, Skeleton } from '../components/ui'
import { BugForm } from '../components/Forms'
import useResource from '../hooks/useResource'
import { useToast } from '../context/ToastContext'
import { bugsApi, projectsApi } from '../services/api'
import { BUG_STATUSES, formatDate, SEVERITIES } from '../utils/format'

export default function Bugs() {
  const bugs = useResource(bugsApi)
  const projects = useResource(projectsApi)
  const [severity, setSeverity] = useState('All')
  const [status, setStatus] = useState('All')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const notify = useToast()
  const loading = bugs.loading || projects.loading
  const error = bugs.error || projects.error
  const visible = bugs.items.filter((b) => (severity === 'All' || b.severity === severity) && (status === 'All' || b.status === status))

  const confirmDelete = async () => {
    setBusy(true)
    try { await bugs.remove(deleting.id); notify('Bug report deleted') } catch (e) { notify(e.message, 'error') }
    setBusy(false); setDeleting(null)
  }

  return (
    <>
      <PageHeader title="Bug reports" description="Log bugs and follow them through to Resolved."
        action={<button className="btn btn-primary" disabled={!projects.items.length} onClick={() => setEditing('new')}><Plus size={16} />Report bug</button>} />
      {loading ? <Skeleton /> : error ? <ErrorState message={error} onRetry={() => { bugs.reload(); projects.reload() }} /> : !projects.items.length ? (
        <EmptyState title="Create a project first" text="Every bug report belongs to a project." action={<Link className="btn btn-primary" to="/projects">Go to projects</Link>} />
      ) : (<>
        <div className="toolbar">
          <select aria-label="Filter by severity" value={severity} onChange={(e) => setSeverity(e.target.value)}>{['All', ...SEVERITIES].map((s) => <option key={s} value={s}>{s === 'All' ? 'All severities' : s}</option>)}</select>
          <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>{['All', ...BUG_STATUSES].map((s) => <option key={s} value={s}>{s === 'All' ? 'All statuses' : s}</option>)}</select>
        </div>
        {bugs.items.length === 0 ? (
          <EmptyState title="No bug reports" text="Nothing reported yet. Report a bug when you find one." action={<button className="btn btn-primary" onClick={() => setEditing('new')}>Report bug</button>} />
        ) : visible.length === 0 ? <EmptyState title="No matching bug reports" text="Try different filters." /> : (
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Bug</th><th>Project</th><th>Severity</th><th>Status</th><th>Reported</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>{visible.map((b) => (
              <tr key={b.id}>
                <td data-label="Bug"><b>{b.title}</b>{b.description && <div className="muted small clamp">{b.description}</div>}</td>
                <td data-label="Project">{b.projects?.name}</td>
                <td data-label="Severity"><Badge kind="sev" value={b.severity} /></td>
                <td data-label="Status"><Badge kind="bug" value={b.status} /></td>
                <td data-label="Reported">{formatDate(b.created_at)}</td>
                <td className="actions">
                  <button className="icon-btn" aria-label={`Edit ${b.title}`} onClick={() => setEditing(b)}><Pencil size={16} /></button>
                  <button className="icon-btn" aria-label={`Delete ${b.title}`} onClick={() => setDeleting(b)}><Trash2 size={16} /></button>
                </td>
              </tr>))}</tbody>
          </table></div>
        )}
      </>)}
      {editing && <BugForm bug={editing === 'new' ? null : editing} projects={projects.items} onClose={() => setEditing(null)}
        onSave={(v) => (editing === 'new' ? bugs.create(v) : bugs.update(editing.id, v))} />}
      {deleting && <ConfirmDialog title="Delete bug report" busy={busy} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} message={`Delete "${deleting.title}"? This cannot be undone.`} />}
    </>
  )
}
