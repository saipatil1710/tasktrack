export const formatDate = (d) =>
  d ? new Date(d.length === 10 ? d + 'T00:00:00' : d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No date'

const today = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t }
export const isOverdue = (task) => task.status !== 'Completed' && task.due_date && new Date(task.due_date + 'T00:00:00') < today()

export const PRIORITIES = ['Low', 'Medium', 'High']
export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed']
export const SEVERITIES = ['Low', 'Medium', 'High', 'Critical']
export const BUG_STATUSES = ['Open', 'In Progress', 'Resolved']
export const PROJECT_STATUSES = ['Planning', 'Active', 'On hold', 'Completed']
