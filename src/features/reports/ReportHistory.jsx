import { useState } from 'react'
import Records from '@/components/tables/Records'
import { column } from '@/components/tables/columns'
import { timestamp } from '@/features/tickets/workflow'
import { title } from '@/features/analytics/format'
import useRecords from '@/utils/useRecords'
import { fetchReportHistory } from '@/store/slices/reportSlice'
export default function ReportHistory() {
  const [page, setPage] = useState(0)
  const query = useRecords('report', 'history', fetchReportHistory, page)
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-semibold">Report history</h2>
      <Records
        query={query}
        page={page}
        onPage={setPage}
        title="report history"
        columns={[
          column('created_at', 'Recorded', (row) => timestamp(row.created_at)),
          column('actor', 'User ID'),
          column('action', 'Event', (row) => title(row.action)),
          column('outcome', 'Outcome'),
          column('detail', 'Request details', (row) => (
            <details className="max-w-lg whitespace-normal">
              <summary className="cursor-pointer font-medium text-primary">
                View request
              </summary>
              <p className="mt-2 break-words">{row.detail}</p>
            </details>
          )),
        ]}
      />
    </section>
  )
}
