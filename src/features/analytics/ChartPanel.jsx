import { lazy, Suspense } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { calendar } from '@/features/assets/schemas'
import { number } from './format'
import { charts } from './charts'
const Chart = lazy(() => import('./Chart'))
export default function ChartPanel({ name, rows = [] }) {
  const { title, values, trend } = charts[name]
  const series = values ?? { amount: 'Tickets' }
  const data = rows.map((row) => ({
    ...row,
    name: trend
      ? calendar(row.label)
      : row.id
        ? row.label + ' · #' + row.id
        : String(row.label),
  }))
  return (
    <section className="min-w-0 rounded-lg border bg-card p-4">
      <h2 className="mb-4 text-base font-semibold">{title}</h2>
      {!data.length ? (
        <p role="status">No data for this selection.</p>
      ) : (
        <>
          <Suspense fallback={<p role="status">Loading chart…</p>}>
            <Chart rows={data} series={series} trend={trend} />
          </Suspense>
          <details className="mt-4 border-t pt-3 text-sm">
            <summary className="cursor-pointer font-medium text-primary">
              View data table
            </summary>
            <div className="mt-3 max-h-80 overflow-auto">
              <Table aria-label={title}>
                <TableHeader>
                  <TableRow>
                    <TableHead>{trend ? 'Period (UTC)' : 'Group'}</TableHead>
                    {Object.values(series).map((value) => (
                      <TableHead key={value}>{value}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell>{row.name}</TableCell>
                      {Object.keys(series).map((key) => (
                        <TableCell key={key}>{number(row[key])}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </details>
        </>
      )}
    </section>
  )
}
