import { label } from '../workflow'
const tones = {
  HIGH: 'bg-amber-50 text-warning',
  CRITICAL: 'bg-red-50 text-destructive',
  ON_HOLD: 'bg-amber-50 text-warning',
  IN_PROGRESS: 'bg-blue-50 text-blue-800',
  REOPENED: 'bg-orange-50 text-orange-900',
  RESOLVED: 'bg-green-50 text-success',
  ASSIGNED: 'bg-teal-50 text-primary',
}
export default function Badge({ value }) {
  return (
    <span
      className={
        'inline-block rounded px-2 py-1 text-xs font-semibold ' +
        (tones[value] ?? 'bg-muted text-foreground')
      }
    >
      {label(value)}
    </span>
  )
}
