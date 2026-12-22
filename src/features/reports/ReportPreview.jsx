import { useRef, useEffect } from 'react'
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
import { useDispatch, useSelector } from 'react-redux'
import { downloadReport } from '@/store/slices/reportSlice'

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
  const dispatch = useDispatch()
  const { loading: isLoading, error } = useSelector((state) => state.report.download)
  const activeDownload = useRef(null)
  useEffect(
    () => () => {
      activeDownload.current?.abort()
    },
    [],
  )
  const keys = Object.keys(rows[0] ?? {})
  async function save() {
    if (activeDownload.current) return
    activeDownload.current = dispatch(downloadReport(request))
    const result = await activeDownload.current
    activeDownload.current = null
    if (downloadReport.fulfilled.match(result))
      toast.success('Download started for ' + result.payload.name)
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
          {message({ status: error })}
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
