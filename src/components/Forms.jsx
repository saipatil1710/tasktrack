import { useState } from 'react'
import { Field, Modal } from './ui'
import { useToast } from '../context/ToastContext'
import { BUG_STATUSES, PRIORITIES, PROJECT_STATUSES, SEVERITIES, TASK_STATUSES } from '../utils/format'

const Select = ({ value, onChange, options }) => (
  <select value={value} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select>
)

// Shared modal form. `fields` renders the inputs, `validate` returns an errors object.
function EntityForm({ title, initial, validate, onSave, onClose, children, savedMessage }) {
  const [v, setV] = useState(initial)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [serverError, setServerError] = useState('')
  const notify = useToast()
  const set = (k) => (val) => setV((p) => ({ ...p, [k]: val }))

  const submit = async (e) => {
    e.preventDefault()
    const errs = validate(v)
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true); setServerError('')
    try { await onSave(v); notify(savedMessage); onClose() } catch (err) { setServerError(err.message); setBusy(false) }
  }
  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {serverError && <div className="alert alert-error" role="alert">{serverError}</div>}
        {children({ v, set, errors })}
        <div className="form-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  )
}

const clean = (v) => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x === '' ? null : x]))

export function ProjectForm({ project, onSave, onClose }) {
  const initial = { name: '', description: '', start_date: '', end_date: '', status: 'Active', ...project }
  return (
    <EntityForm title={project ? 'Edit project' : 'New project'} initial={initial} onClose={onClose} savedMessage="Project saved"
      validate={(v) => {
        const e = {}
        if (!v.name.trim()) e.name = 'Enter a project name.'
        if (v.start_date && v.end_date && v.end_date < v.start_date) e.end_date = 'End date must be on or after the start date.'
        return e
      }}
      onSave={(v) => onSave(clean({ name: v.name.trim(), description: v.description, start_date: v.start_date, end_date: v.end_date, status: v.status }))}>
      {({ v, set, errors }) => (<>
        <Field label="Project name" error={errors.name}><input value={v.name} onChange={(e) => set('name')(e.target.value)} autoFocus /></Field>
        <Field label="Description"><textarea rows={3} value={v.description} onChange={(e) => set('description')(e.target.value)} /></Field>
        <div className="grid-2">
          <Field label="Start date"><input type="date" value={v.start_date || ''} onChange={(e) => set('start_date')(e.target.value)} /></Field>
          <Field label="End date" error={errors.end_date}><input type="date" value={v.end_date || ''} onChange={(e) => set('end_date')(e.target.value)} /></Field>
        </div>
        <Field label="Status"><Select value={v.status} onChange={set('status')} options={PROJECT_STATUSES} /></Field>
      </>)}
    </EntityForm>
  )
}

export function TaskForm({ task, projects, defaultProjectId, onSave, onClose }) {
  const initial = { title: '', description: '', project_id: defaultProjectId || projects[0]?.id || '', priority: 'Medium', status: 'Pending', due_date: '', ...task }
  return (
    <EntityForm title={task ? 'Edit task' : 'New task'} initial={initial} onClose={onClose} savedMessage="Task saved"
      validate={(v) => {
        const e = {}
        if (!v.title.trim()) e.title = 'Enter a task title.'
        if (!v.project_id) e.project_id = 'Choose a project.'
        return e
      }}
      onSave={(v) => onSave(clean({ title: v.title.trim(), description: v.description, project_id: v.project_id, priority: v.priority, status: v.status, due_date: v.due_date }))}>
      {({ v, set, errors }) => (<>
        <Field label="Title" error={errors.title}><input value={v.title} onChange={(e) => set('title')(e.target.value)} autoFocus /></Field>
        <Field label="Description"><textarea rows={3} value={v.description} onChange={(e) => set('description')(e.target.value)} /></Field>
        <Field label="Project" error={errors.project_id}>
          <select value={v.project_id} onChange={(e) => set('project_id')(e.target.value)}>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        <div className="grid-3">
          <Field label="Priority"><Select value={v.priority} onChange={set('priority')} options={PRIORITIES} /></Field>
          <Field label="Status"><Select value={v.status} onChange={set('status')} options={TASK_STATUSES} /></Field>
          <Field label="Due date"><input type="date" value={v.due_date || ''} onChange={(e) => set('due_date')(e.target.value)} /></Field>
        </div>
      </>)}
    </EntityForm>
  )
}

export function BugForm({ bug, projects, defaultProjectId, onSave, onClose }) {
  const initial = { title: '', description: '', project_id: defaultProjectId || projects[0]?.id || '', severity: 'Medium', status: 'Open', ...bug }
  return (
    <EntityForm title={bug ? 'Edit bug report' : 'Report a bug'} initial={initial} onClose={onClose} savedMessage="Bug report saved"
      validate={(v) => {
        const e = {}
        if (!v.title.trim()) e.title = 'Enter a short summary of the bug.'
        if (!v.project_id) e.project_id = 'Choose a project.'
        return e
      }}
      onSave={(v) => onSave(clean({ title: v.title.trim(), description: v.description, project_id: v.project_id, severity: v.severity, status: v.status }))}>
      {({ v, set, errors }) => (<>
        <Field label="Title" error={errors.title}><input value={v.title} onChange={(e) => set('title')(e.target.value)} autoFocus /></Field>
        <Field label="Description"><textarea rows={4} value={v.description} onChange={(e) => set('description')(e.target.value)} /></Field>
        <Field label="Project" error={errors.project_id}>
          <select value={v.project_id} onChange={(e) => set('project_id')(e.target.value)}>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        <div className="grid-2">
          <Field label="Severity"><Select value={v.severity} onChange={set('severity')} options={SEVERITIES} /></Field>
          <Field label="Status"><Select value={v.status} onChange={set('status')} options={BUG_STATUSES} /></Field>
        </div>
      </>)}
    </EntityForm>
  )
}
