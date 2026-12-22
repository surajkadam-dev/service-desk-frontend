import { fetchDepartments } from '@/store/slices/departmentSlice'
import { useMemo, useState } from 'react'
import { fetchEmployees, fetchStaff } from '@/store/slices/employeeSlice'
import { fetchEngineers } from '@/store/slices/engineerSlice'
import useRecords from '@/utils/useRecords'
import Records from '@/components/tables/Records'
import { column, activeText } from '@/components/tables/columns'
import { timestamp } from '@/features/tickets/workflow'
import { AccountEditor, RoleEditor } from '@/features/organisation/PersonActions'
import EngineerEditor from '@/features/organisation/EngineerEditor'

export function Directory({ engineers }) {
  const [page, setPage] = useState(0)
  const [order, setOrder] = useState({ sort: 'name', direction: 'asc' })
  const params = useMemo(() => ({ page, size: 20, ...order }), [page, order])
  const query = useRecords(
    engineers ? 'engineer' : 'employee',
    'directory',
    engineers ? fetchEngineers : fetchEmployees,
    params,
  )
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
export function Membership({ engineers }) {
  const [page, setPage] = useState(0)
  const [department, setDepartment] = useState('')
  const departmentQuery = useRecords('department', 'list', fetchDepartments)
  const departments = departmentQuery.currentData
  const params = useMemo(
    () => ({ page, departmentId: department || undefined }),
    [page, department],
  )
  const query = useRecords('employee', 'people', fetchStaff, params)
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
        {departmentQuery.error && (
          <button type="button" onClick={departmentQuery.refetch}>
            Retry department lookup
          </button>
        )}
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
              <AccountEditor row={row} departmentQuery={departmentQuery} />
            ),
          ),
        ]}
      />
    </>
  )
}
