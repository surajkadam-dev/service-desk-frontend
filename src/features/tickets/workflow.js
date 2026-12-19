export const STATUSES = [
  'OPEN',
  'ASSIGNED',
  'IN_PROGRESS',
  'ON_HOLD',
  'RESOLVED',
  'REOPENED',
  'CLOSED',
  'CANCELLED',
]
export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
export function queues(role) {
  if (role === 'ADMIN') return { all: 'All tickets', mine: 'My tickets' }
  if (role === 'ENGINEER') return { assigned: 'Assigned to me', mine: 'My tickets' }
  return { mine: 'My tickets' }
}
export function permissions(ticket, user) {
  const owner = ticket.createdBy === user.id
  const admin = user.role === 'ADMIN'
  const engineer = user.role === 'ENGINEER' && ticket.assignedTo === user.id
  const state = ticket.status
  return {
    edit: owner && state === 'OPEN',
    assign: admin && state === 'OPEN',
    reassign: admin && ['ASSIGNED', 'IN_PROGRESS', 'ON_HOLD', 'REOPENED'].includes(state),
    internal: admin || engineer,
    start: engineer && ['ASSIGNED', 'REOPENED'].includes(state),
    hold: engineer && state === 'IN_PROGRESS',
    resume: engineer && state === 'ON_HOLD',
    resolve: engineer && state === 'IN_PROGRESS',
    cancel: owner && ['OPEN', 'ASSIGNED'].includes(state),
    close: owner && state === 'RESOLVED',
    reopen: owner && state === 'RESOLVED',
  }
}
export function transitionPayload(action, text) {
  if (action === 'start') return { command: 'start' }
  if (action === 'resolve') return { command: 'resolve', body: { resolution: text } }
  const body = { action: action.toUpperCase() }
  if (['cancel', 'hold', 'reopen'].includes(action)) body.reason = text
  return { command: 'action', body }
}
export const label = (value) =>
  value.charAt(0) + value.slice(1).replaceAll('_', ' ').toLowerCase()
export function timestamp(value) {
  if (!value) return '—'
  if (!/(Z|[+-]\d\d:\d\d)$/.test(value)) return value
  return (
    new Date(value).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    }) + ' IST'
  )
}
export function ticketError(error) {
  return (
    {
      400: 'Check the submitted details and try again.',
      403: 'You do not have access to this record or action.',
      404: 'This record is no longer available.',
      409: 'The ticket state or engineer availability has changed. Review the latest details before trying again.',
    }[error?.status] ??
    'Unable to confirm the request. Check your connection and refresh before retrying.'
  )
}
