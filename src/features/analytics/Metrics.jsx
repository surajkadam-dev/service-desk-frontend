import { number } from './format'
export default function Metrics({ items, columns }) {
  return (
    <dl
      className={
        columns === 3
          ? 'grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-3'
          : 'grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-3 xl:grid-cols-4'
      }
    >
      {Object.entries(items).map(([key, value]) => (
        <div key={key} className="bg-card px-4 py-3">
          <dt className="text-sm text-muted-foreground">{key}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">
            {typeof value === 'string' ? value : number(value)}
          </dd>
        </div>
      ))}
    </dl>
  )
}
