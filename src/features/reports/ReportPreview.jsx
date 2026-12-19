import { Download } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { title, message } from '@/features/analytics/format'
import { calendar } from '@/features/assets/schemas'
import { timestamp } from '@/features/tickets/workflow'
import { useDownloadReportMutation } from './reportApi'

function display(key, value) {
  if (value == null) return '—'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (['warranty', 'maintenance_date'].includes(key)) return calendar(value)
  if (
    ['created_at', 'resolved_at', 'response_due', 'resolution_due', 'first_response'].includes(
      key,
    )
  )
    return timestamp(value)
  if (typeof value === 'number' && !['id', 'engineer_id', 'ticket_id', 'actor'].includes(key))
    return value.toLocaleString('en-IN')
  return String(value)
}
export default function ReportPreview({ request, rows }) {
  const [download, { isLoading, error }] = useDownloadReportMutation()
  const keys = Object.keys(rows[0] ?? {})
  async function save() {
    const result = await download(request)
    if (result.data) toast.success('Download started for ' + result.data.name)
  }
  return (
    <section className="overflow-hidden rounded-lg border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
        <div>
          <h2 className="font-semibold">{title(request.reportType)}</h2>
          <p className="text-sm text-muted-foreground">
            {calendar(request.fromDate)} – {calendar(request.toDate)} UTC · {rows.length}{' '}
            preview rows
          </p>
        </div>
        <Button onClick={save} disabled={isLoading}>
          <Download />
          {isLoading ? 'Preparing file…' : 'Download ' + request.format}
        </Button>
      </div>
      {error && (
        <p className="p-4 text-destructive" role="alert">
          {message(error)}
        </p>
      )}
      {!rows.length ? (
        <p className="p-4">No records matched the selection.</p>
      ) : (
        <Table aria-label="Report preview">
          <TableHeader>
            <TableRow>
              {keys.map((key) => (
                <TableHead className="px-4" key={key}>
                  {title(key)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow key={index}>
                {keys.map((key) => (
                  <TableCell
                    className="max-w-sm whitespace-normal break-words px-4 py-3"
                    key={key}
                  >
                    {display(key, row[key])}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  )
}
