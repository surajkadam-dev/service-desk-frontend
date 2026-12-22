import { useMemo, useState } from 'react'
import { useWatch } from 'react-hook-form'
import Control from '@/components/forms/Control'
import useRecords from '@/utils/useRecords'
import { fetchDepartments } from '@/store/slices/departmentSlice'
import { fetchCatalogue } from '@/store/slices/categorySlice'
import { fetchEngineers } from '@/store/slices/engineerSlice'
import { STATUSES, PRIORITIES, label } from '@/features/tickets/workflow'
import { TYPES } from '@/features/assets/schemas'
import { scopeFor, GROUPS } from './filters'
import { Button } from '@/components/ui/button'

function Options({ name, title, values }) {
  return (
    <Control name={name} label={title}>
      <option value="">All</option>
      {values.map((value) => (
        <option key={value} value={value}>
          {label(value)}
        </option>
      ))}
    </Control>
  )
}
function EngineerSelect() {
  const [page, setPage] = useState(0)
  const selected = useWatch({ name: 'engineerId' })
  const params = useMemo(() => ({ page, size: 20, sort: 'name', direction: 'asc' }), [page])
  const {
    currentData: data,
    error: isError,
    refetch,
  } = useRecords('engineer', 'directory', fetchEngineers, params)
  return (
    <div>
      <Control name="engineerId" label="Engineer">
        <option value="">All engineers</option>
        {selected && !data?.items.some((row) => String(row.id) === String(selected)) && (
          <option value={selected}>Engineer #{selected}</option>
        )}
        {data?.items.map((row) => (
          <option key={row.id} value={row.id}>
            {row.name} · #{row.id}
          </option>
        ))}
      </Control>
      {isError && (
        <button type="button" onClick={refetch}>
          Retry engineer list
        </button>
      )}
      {(page > 0 || data?.total > 20) && (
        <div className="flex items-center gap-1 text-xs">
          {[-1, 1].map((delta) => (
            <Button
              key={delta}
              type="button"
              size="sm"
              variant="ghost"
              disabled={!data || (delta < 0 ? !page : (page + 1) * data.size >= data.total)}
              onClick={() => {
                setPage(page + delta)
              }}
            >
              {delta < 0 ? 'Previous' : 'Next'} engineers
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
export default function FilterFields({ report = false }) {
  const type = useWatch({ name: 'reportType' })
  const scope = scopeFor(type)
  const departments = useRecords(
    'department',
    'list',
    fetchDepartments,
    undefined,
    scope !== 'audit',
  )
  const categories = useRecords(
    'category',
    'list',
    fetchCatalogue,
    'CATEGORY',
    scope === 'tickets',
  )
  return (
    <div className={'grid gap-3 text-sm sm:grid-cols-2 ' + (report ? '' : 'xl:grid-cols-4')}>
      <Control name="fromDate" type="date" label="From (UTC)" />
      <Control name="toDate" type="date" label="To (UTC)" />
      {!report && (
        <Control name="grouping" label="Group by">
          {GROUPS.map((value) => (
            <option key={value} value={value}>
              {label(value)}
            </option>
          ))}
        </Control>
      )}
      {scope !== 'audit' && (
        <>
          <div>
            <Control name="departmentId" label="Department">
              <option value="">All departments</option>
              {departments.currentData?.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name}
                </option>
              ))}
            </Control>
            {departments.error && (
              <button type="button" onClick={departments.refetch}>
                Retry departments
              </button>
            )}
          </div>
          <Options name="assetType" title="Asset type" values={TYPES} />
        </>
      )}
      {scope === 'tickets' && (
        <>
          <EngineerSelect />
          <Options name="status" title="Status" values={STATUSES} />
          <Options name="priority" title="Priority" values={PRIORITIES} />
          <div>
            <Options
              name="category"
              title="Category"
              values={categories.currentData?.map((row) => row.code) ?? []}
            />
            {categories.error && (
              <button type="button" onClick={categories.refetch}>
                Retry categories
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
