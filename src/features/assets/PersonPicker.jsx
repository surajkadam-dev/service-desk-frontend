import { useMemo, useState } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import useRecords from '@/utils/useRecords'
import { fetchEngineers } from '@/store/slices/engineerSlice'
import { fetchStaff } from '@/store/slices/employeeSlice'
import Pagination from '@/components/tables/Pagination'
import Feedback from '@/components/feedback/Feedback'

export default function PersonPicker({ engineers = false, exclude }) {
  const [page, setPage] = useState(0)
  const [selection, setSelection] = useState('')
  const name = engineers ? 'engineerId' : 'ownerId'
  const params = useMemo(
    () => (engineers ? { page, size: 20, sort: 'name', direction: 'asc' } : { page }),
    [engineers, page],
  )
  const {
    currentData: data,
    error,
    refetch,
  } = useRecords(
    engineers ? 'engineer' : 'employee',
    engineers ? 'directory' : 'people',
    engineers ? fetchEngineers : fetchStaff,
    params,
  )
  const {
    setValue,
    formState: { errors },
  } = useFormContext()
  const id = useWatch({ name })
  if (error) return <Feedback title="Unable to load staff" onRetry={refetch} />
  if (!data) return <p role="status">Loading staff…</p>
  const rows = engineers ? data.items : data
  return (
    <fieldset className="min-w-0">
      <legend className="font-medium">
        {engineers ? 'Maintenance engineer' : 'New owner'} · {selection || 'Choose a person'}
      </legend>
      <div className="mt-2 max-h-44 overflow-auto rounded border">
        {!rows.length && <p className="p-3">No staff on this page.</p>}
        {rows.map((person) => (
          <label
            className="block cursor-pointer p-2 hover:bg-accent has-disabled:opacity-50"
            key={person.id}
          >
            <input
              type="radio"
              className="mr-2"
              name={name}
              checked={id === person.id}
              disabled={person.id === exclude || (!engineers && !person.active)}
              onChange={() => {
                setValue(name, person.id, { shouldValidate: true })
                setSelection(person.name + ' #' + person.id)
              }}
            />
            {person.name} · #{person.id}
            {!engineers && !person.active ? ' (inactive)' : ''}
          </label>
        ))}
      </div>
      <Pagination
        page={page}
        hasNext={engineers ? (page + 1) * data.size < data.total : rows.length === 50}
        onChange={setPage}
      />
      {errors[name] && (
        <p role="alert" className="text-destructive">
          {errors[name].message}
        </p>
      )}
    </fieldset>
  )
}
