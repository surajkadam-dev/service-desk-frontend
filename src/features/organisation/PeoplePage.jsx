import { Button } from '@/components/ui/button'
import RegistrationDialog from './RegistrationDialog'
import RegistrationsTable from './RegistrationsTable'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import PageHeader from '@/components/common/PageHeader'
import Views from '@/components/common/Views'
import Records from '@/components/tables/Records'
import { column, activeText } from '@/components/tables/columns'
import { timestamp } from '@/features/tickets/workflow'
import { useDirectoryQuery, usePeopleQuery, useDepartmentsQuery } from './organisationApi'
import { AccountEditor, RoleEditor } from './PersonActions'
import EngineerEditor from './EngineerEditor'

function Directory({ engineers }) {
  const [page, setPage] = useState(0)
  const [order, setOrder] = useState({ sort: 'name', direction: 'asc' })
  const query = useDirectoryQuery({ engineers, page, ...order })
  function sortBy(sort) {
    setPage(0)
    setOrder({
      sort,
      direction: order.sort === sort && order.direction === 'asc' ? 'desc' : 'asc',
    })
  }
  return (
    <Records
      title="directory"
      query={query}
      page={page}
      onPage={setPage}
      {...order}
      onSort={sortBy}
      columns={[
        column('id', 'ID', null, true),
        column('name', 'Name', null, true),
        column('email', 'Email'),
        column('role', 'Role'),
        column('createdAt', 'Registered', (row) => timestamp(row.createdAt), true),
        column('edit', 'Actions', (row) => <RoleEditor row={row} />),
      ]}
    />
  )
}
function Membership({ engineers }) {
  const [page, setPage] = useState(0)
  const [department, setDepartment] = useState('')
  const { data: departments } = useDepartmentsQuery()
  const query = usePeopleQuery({ page, departmentId: department || undefined })
  const columns = [
    column('id', 'ID'),
    column('name', 'Name'),
    column('role', 'Role'),
    column('active', 'Account', activeText),
    column(
      'department_id',
      'Department',
      (row) =>
        departments?.find((item) => item.id === row.department_id)?.name ??
        row.department_id ??
        '—',
    ),
  ]
  if (engineers)
    columns.push(
      column('skills', 'Skills'),
      column('capacity', 'Capacity'),
      column('available', 'Available', (row) =>
        row.available == null ? '—' : row.available ? 'Yes' : 'No',
      ),
    )
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter by department"
          className="desk-control"
          value={department}
          onChange={(event) => {
            setDepartment(event.target.value)
            setPage(0)
          }}
        >
          <option value="">All departments</option>
          {departments?.map((row) => (
            <option value={row.id} key={row.id}>
              {row.name}
            </option>
          ))}
        </select>
        {engineers && (
          <p className="text-sm text-muted-foreground">
            The profile list covers all staff. Only engineer rows can be configured.
          </p>
        )}
      </div>
      <Records
        query={query}
        title="staff profiles"
        page={page}
        onPage={setPage}
        columns={[
          ...columns,
          column('edit', 'Actions', (row) =>
            engineers ? (
              row.role === 'ENGINEER' ? (
                <EngineerEditor row={row} />
              ) : (
                '—'
              )
            ) : (
              <AccountEditor row={row} />
            ),
          ),
        ]}
      />
    </>
  )
}
export default function PeoplePage() {
  const engineers = useLocation().pathname.startsWith('/engineers')
  const [dialog, setDialog] = useState(null)
  const [view, setView] = useState('directory')
  return (
    <>
      <PageHeader title={engineers ? 'Engineers' : 'Users'}>
        {!engineers && (
          <Button onClick={() => setDialog({ action: 'authorise' })}>
            Authorise employee
          </Button>
        )}
      </PageHeader>
      <Views
        value={view}
        onChange={setView}
        options={{
          directory: 'Directory',
          ...(!engineers ? { registrations: 'Registration authorisations' } : {}),
          membership: engineers ? 'Staff and engineer settings' : 'Membership and access',
        }}
      />
      {!engineers && dialog && (
        <RegistrationDialog {...dialog} onClose={() => setDialog(null)} />
      )}
      {!engineers && view === 'registrations' ? (
        <RegistrationsTable open={setDialog} />
      ) : view === 'directory' ? (
        <Directory engineers={engineers} />
      ) : (
        <Membership engineers={engineers} />
      )}
    </>
  )
}
