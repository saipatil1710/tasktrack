import { useEffect } from 'react'
import { X } from 'lucide-react'

export function Logo({ size = 22 }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="6" fill="currentColor" /><path d="M9 16.5l5 5 9-11" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
      TaskTrack
    </span>
  )
}

export function PageHeader({ title, description, action }) {
  return (
    <div className="page-header">
      <div><h1>{title}</h1>{description && <p className="muted">{description}</p>}</div>
      {action}
    </div>
  )
}

const slug = (s) => s.toLowerCase().replace(/\s+/g, '-')
export const Badge = ({ value, kind }) => <span className={`badge badge-${kind}-${slug(value)}`}>{value}</span>

export function Field({ label, error, children }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {error && <span className="field-error">{error}</span>}
    </label>
  )
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        {children}
      </div>
    </div>
  )
}

export function ConfirmDialog({ title, message, confirmLabel = 'Delete', onConfirm, onCancel, busy }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p>{message}</p>
      <div className="form-actions">
        <button className="btn" onClick={onCancel}>Cancel</button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Deleting…' : confirmLabel}</button>
      </div>
    </Modal>
  )
}

export function EmptyState({ title, text, action }) {
  return <div className="empty"><h3>{title}</h3><p className="muted">{text}</p>{action}</div>
}

export const ErrorState = ({ message, onRetry }) => (
  <div className="alert alert-error" role="alert">{message} {onRetry && <button className="link-btn" onClick={onRetry}>Try again</button>}</div>
)

export const Skeleton = ({ rows = 4 }) => (
  <div aria-busy="true" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton" />)}</div>
)
