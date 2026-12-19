export const number = (value) =>
  value == null ? '—' : Number(value).toLocaleString('en-IN', { maximumFractionDigits: 1 })
export const title = (value) =>
  value
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/^./, (letter) => letter.toUpperCase())
    .replace(/\bsla\b/i, 'SLA')
export function message(error) {
  const status = error?.originalStatus ?? error?.status
  return (
    {
      400: 'Check the filters and narrow the date range. Reports allow up to 1,000 rows.',
      401: 'Sign in again to continue.',
      403: 'You do not have permission to access this information.',
      404: 'The requested resource is unavailable.',
      409: 'The data has changed. Refresh and try again.',
      429: 'Too many requests. Please wait before trying again.',
      CUSTOM_ERROR: 'The response did not match the requested file format.',
    }[status] ?? 'Unable to retrieve data. Check the service and try again.'
  )
}
export function overviewItems(metrics) {
  return {
    'Tickets raised': metrics.total,
    Backlog: metrics.backlog,
    Completed: metrics.completed,
    'Resolution rate': metrics.total ? number(metrics.resolutionRate) + '%' : '—',
    'At risk': metrics.at_risk,
    'SLA breaches': metrics.breached,
    'SLA compliance': metrics.measured ? number(metrics.slaCompliance) + '%' : '—',
    'Mean resolution (min)': metrics.completed ? metrics.resolution_minutes : null,
  }
}
// Spring emits zero minutes both for a same-minute resolution and for an empty period.
export function resolutionPoints(rows, trends = []) {
  const resolved = new Map(trends.map((row) => [row.label, row.resolved]))
  return rows.map((row) => (resolved.get(row.label) === 0 ? { ...row, minutes: null } : row))
}
