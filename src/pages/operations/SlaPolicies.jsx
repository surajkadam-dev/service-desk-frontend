import { useState } from 'react'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import PageHeader from '@/components/common/PageHeader'
import Panel from '@/components/common/Panel'
import Records from '@/components/tables/Records'
import { column } from '@/components/tables/columns'
import Control from '@/components/forms/Control'
import Editor from '@/components/forms/Editor'
import { integer } from '@/components/forms/validation'
import { timestamp, label } from '@/features/tickets/workflow'
import useRecords from '@/utils/useRecords'
import { useDispatch } from 'react-redux'
import { fetchPolicies, savePolicy, fetchEscalations } from '@/store/slices/operationsSlice'
const minutes = integer(1, 525600)
const schema = z
  .object({ responseMinutes: minutes, resolutionMinutes: minutes })
  .refine((values) => values.resolutionMinutes >= values.responseMinutes, {
    path: ['resolutionMinutes'],
    message: 'Resolution must allow at least as much time as response.',
  })
function Policy({ row }) {
  const dispatch = useDispatch()
  return (
    <Panel label="Edit" title={label(row.priority) + ' priority targets'}>
      {(close) => (
        <Editor
          defaults={{
            responseMinutes: row.response_minutes,
            resolutionMinutes: row.resolution_minutes,
          }}
          schema={schema}
          save={(values) => dispatch(savePolicy({ ...values, priority: row.priority }))}
          close={close}
        >
          <Control name="responseMinutes" type="number" label="Response time in minutes" />
          <Control name="resolutionMinutes" type="number" label="Resolution time in minutes" />
          <p>
            Changes apply when deadlines are calculated. Existing deadlines are not rewritten.
          </p>
        </Editor>
      )}
    </Panel>
  )
}
export default function SlaPolicies() {
  const [page, setPage] = useState(0)
  const policies = useRecords('operations', 'policies', fetchPolicies)
  const escalations = useRecords('operations', 'escalations', fetchEscalations, page)
  return (
    <>
      <PageHeader
        title="Service levels"
        description="Continuous targets in minutes, including time on hold."
      />
      <Records
        title="policies"
        query={policies}
        columns={[
          column('priority', 'Priority', (row) => label(row.priority)),
          column('response_minutes', 'Response (min)'),
          column('resolution_minutes', 'Resolution (min)'),
          column('edit', 'Actions', (row) => <Policy row={row} />),
        ]}
      />
      <h2 className="mb-3 mt-8 text-lg font-semibold">Escalation log</h2>
      <Records
        title="escalations"
        query={escalations}
        page={page}
        onPage={setPage}
        columns={[
          column('created_at', 'Recorded', (row) => timestamp(row.created_at)),
          column('ticket_id', 'Ticket', (row) => (
            <Link className="text-primary underline" to={'/tickets/' + row.ticket_id}>
              INC-{row.ticket_id}
            </Link>
          )),
          column('action', 'Event'),
          column('note', 'Details'),
        ]}
      />
    </>
  )
}
