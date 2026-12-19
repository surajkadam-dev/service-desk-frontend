export const charts = {
  'ticket-trends': {
    title: 'Ticket trends',
    values: { created: 'Raised', resolved: 'Resolved' },
    trend: true,
  },
  'status-distribution': { title: 'Ticket status' },
  'priority-distribution': { title: 'Priority' },
  'category-distribution': { title: 'Category' },
  'engineer-performance': {
    title: 'Engineer performance',
    values: { assigned: 'Assigned', completed: 'Completed' },
  },
  'engineer-workload': { title: 'Engineer workload', values: { workload: 'Active tickets' } },
  'sla-compliance': { title: 'SLA compliance' },
  'sla-trends': { title: 'SLA breaches', values: { breaches: 'Breaches' }, trend: true },
  departments: { title: 'Departments' },
  'asset-incidents': { title: 'Incidents by asset' },
  'asset-status': { title: 'Current asset status', values: { amount: 'Assets' } },
  'resolution-trends': {
    title: 'Mean resolution time',
    values: { minutes: 'Minutes' },
    trend: true,
  },
  'reopening-trends': {
    title: 'Reopened tickets',
    values: { reopened: 'Reopened' },
    trend: true,
  },
}
