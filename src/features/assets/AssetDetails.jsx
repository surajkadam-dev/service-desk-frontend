import { Link } from 'react-router-dom'
import Panel from '@/components/common/Panel'
import Records from '@/components/tables/Records'
import { column } from '@/components/tables/columns'
import { timestamp, label } from '@/features/tickets/workflow'
import useRecords from '@/utils/useRecords'
import { fetchAssetHistory, fetchAssetIncidents } from '@/store/slices/assetSlice'
import { calendar } from './schemas'

function History({ id }) {
  const history = useRecords('asset', 'history', fetchAssetHistory, id)
  const incidents = useRecords('asset', 'incidents', fetchAssetIncidents, id)
  return (
    <>
      <h3 className="font-semibold">Movements and maintenance</h3>
      <Records
        title="movement history"
        query={history}
        columns={[
          column('action', 'Action', (row) => label(row.action)),
          column('created_at', 'Recorded', (row) => timestamp(row.created_at)),
          column('actor', 'Actor ID'),
          column('owner_id', 'Owner ID'),
          column('note', 'Note', (row) => (
            <p className="w-48 whitespace-pre-wrap break-words">{row.note}</p>
          )),
          column('engineer_id', 'Engineer ID'),
          column('maintenance_date', 'Service date', (row) => calendar(row.maintenance_date)),
          column('cost', 'Cost'),
          column('ticket_id', 'Ticket ID'),
        ]}
      />
      <h3 className="font-semibold">Related incidents</h3>
      <Records
        title="asset incidents"
        query={incidents}
        columns={[
          column('id', 'Ticket', (row) => (
            <Link className="text-primary underline" to={'/tickets/' + row.id}>
              {row.title}
            </Link>
          )),
          column('status', 'Status', (row) => label(row.status)),
          column('created_at', 'Created', (row) => timestamp(row.created_at)),
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Each history shows up to 100 recent records.
      </p>
    </>
  )
}
export default function AssetDetails({ row, admin }) {
  const fields = {
    Name: row.name,
    Type: row.asset_type,
    Status: label(row.status),
    Manufacturer: row.manufacturer,
    Model: row.model,
    'Serial number': row.serial_number,
    Location: row.location,
    'Department ID': row.department_id,
    'Owner ID': row.owner_id,
    Purchased: calendar(row.purchased),
    Cost: row.cost,
    Warranty: calendar(row.warranty),
    Coverage: row.coverage,
    Registered: timestamp(row.created_at),
    Updated: timestamp(row.updated_at),
  }
  return (
    <Panel label="Details" title={row.tag + ' · #' + row.id}>
      <dl className="divide-y text-sm">
        {Object.entries(fields).map(([key, value]) => (
          <div key={key} className="flex justify-between gap-4 py-2">
            <dt className="shrink-0 text-muted-foreground">{key}</dt>
            <dd className="break-all">{value ?? '—'}</dd>
          </div>
        ))}
      </dl>
      {admin && <History id={row.id} />}
    </Panel>
  )
}
