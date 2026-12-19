import Control from '@/components/forms/Control'
import { useDepartmentsQuery } from './organisationApi'
export default function DepartmentSelect({ current }) {
  const { data, error, refetch } = useDepartmentsQuery()
  return (
    <>
      <Control name="departmentId" label="Department">
        <option value="">No department</option>
        {current && !data?.some((row) => row.id === current && row.active) && (
          <option value={current}>#{current} · check membership</option>
        )}
        {data
          ?.filter((row) => row.active)
          .map((row) => (
            <option key={row.id} value={row.id}>
              {row.name}
            </option>
          ))}
      </Control>
      {error && (
        <button type="button" onClick={refetch}>
          Retry department lookup
        </button>
      )}
    </>
  )
}
