import { useState, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { Button } from '@/components/ui/button'
import Records from '@/components/tables/Records'
import { column } from '@/components/tables/columns'
import { timestamp, label } from '@/features/tickets/workflow'
import { fetchRegistrations, clearRegistrations } from '@/store/slices/registrationCodeSlice'
import useRecords from '@/utils/useRecords'

const colours = {
  PENDING: 'bg-amber-50 text-warning',
  REGISTERED: 'bg-green-50 text-success',
  EXPIRED: 'bg-muted text-muted-foreground',
  REVOKED: 'bg-red-50 text-destructive',
}
function Actions({ row, open }) {
  if (!['PENDING', 'EXPIRED'].includes(row.status)) return '—'
  return (
    <div className="flex gap-2">
      <Button size="sm" variant="outline" onClick={() => open({ action: 'regenerate', row })}>
        Generate new code
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="text-destructive"
        onClick={() => open({ action: 'revoke', row })}
      >
        Revoke
      </Button>
    </div>
  )
}
export default function RegistrationsTable({ open }) {
  const dispatch = useDispatch()
  useEffect(
    () => () => {
      dispatch(clearRegistrations())
    },
    [dispatch],
  )
  const [filters, setFilters] = useState({ page: 0, size: 20, sort: 'id', direction: 'desc' })
  const query = useRecords('registrationCode', 'records', fetchRegistrations, filters)
  function sortBy(sort) {
    setFilters({
      ...filters,
      page: 0,
      sort,
      direction: filters.sort === sort && filters.direction === 'asc' ? 'desc' : 'asc',
    })
  }
  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <select
          className="desk-control"
          aria-label="Registration status"
          value={filters.status ?? ''}
          onChange={(event) =>
            setFilters({ ...filters, page: 0, status: event.target.value || undefined })
          }
        >
          <option value="">All statuses</option>
          {Object.keys(colours).map((status) => (
            <option key={status} value={status}>
              {label(status)}
            </option>
          ))}
        </select>
        <Button variant="outline" disabled={query.isFetching} onClick={() => query.refetch()}>
          Refresh
        </Button>
      </div>
      <Records
        title="registration authorisations"
        query={query}
        page={filters.page}
        onPage={(page) => setFilters({ ...filters, page })}
        sort={filters.sort}
        direction={filters.direction}
        onSort={sortBy}
        columns={[
          column('employeeId', 'Employee ID', null, true),
          column('email', 'Official email', null, true),
          column('status', 'Status', (row) => (
            <span className={'rounded px-2 py-1 text-xs font-semibold ' + colours[row.status]}>
              {label(row.status)}
            </span>
          )),
          column('createdAt', 'Created', (row) => timestamp(row.createdAt), true),
          column('expiresAt', 'Expires', (row) => timestamp(row.expiresAt), true),
          column('actions', 'Actions', (row) => <Actions row={row} open={open} />),
        ]}
      />
    </>
  )
}
