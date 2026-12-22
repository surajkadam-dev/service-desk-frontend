import { useState } from 'react'
import PageHeader from '@/components/common/PageHeader'
import Panel from '@/components/common/Panel'
import Records from '@/components/tables/Records'
import { column } from '@/components/tables/columns'
import { Button } from '@/components/ui/button'
import { timestamp } from '@/features/tickets/workflow'
import useRecords from '@/utils/useRecords'
import { fetchAuditLogs } from '@/store/slices/operationsSlice'

function Detail({ row }) {
  return (
    <Panel label="Details" title={row.action}>
      <dl className="space-y-4 text-sm">
        {Object.entries({
          'Event ID': row.id,
          Recorded: timestamp(row.created_at),
          'Actor ID': row.actor,
          Outcome: row.outcome,
          Resource: row.resource_type,
          'Resource ID': row.resource_id,
          Detail: row.detail,
          'Correlation ID': row.correlation,
        }).map(([key, value]) => (
          <div key={key}>
            <dt className="text-muted-foreground">{key}</dt>
            <dd className="whitespace-pre-wrap break-words">{value ?? '—'}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  )
}
export default function AuditLogs() {
  const [filter, setFilter] = useState({ action: '', page: 0 })
  const query = useRecords('operations', 'audit', fetchAuditLogs, filter)
  return (
    <>
      <PageHeader title="Audit log" />
      <form
        className="mb-4 flex flex-wrap gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setFilter({ action: event.currentTarget.elements.prefix.value.trim(), page: 0 })
        }}
      >
        <input
          aria-label="Action prefix"
          name="prefix"
          className="desk-control"
          placeholder="Action prefix"
        />
        <Button>Filter</Button>
        <Button
          type="reset"
          variant="outline"
          onClick={() => setFilter({ action: '', page: 0 })}
        >
          Clear
        </Button>
      </form>
      <Records
        title="audit log"
        query={query}
        page={filter.page}
        onPage={(page) => setFilter({ ...filter, page })}
        columns={[
          column('created_at', 'Time', (row) => timestamp(row.created_at)),
          column('action', 'Action'),
          column('actor', 'Actor ID'),
          column('resource_type', 'Resource'),
          column('resource_id', 'Resource ID'),
          column('outcome', 'Outcome'),
          column('view', 'Record', (row) => <Detail row={row} />),
        ]}
      />
    </>
  )
}
