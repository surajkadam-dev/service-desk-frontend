import Control from '@/components/forms/Control'
import useRecords from '@/utils/useRecords'
import { fetchDepartments } from '@/store/slices/departmentSlice'
export default function DepartmentSelect({ current }) {
  const {
    currentData: data,
    error,
    refetch,
  } = useRecords('department', 'list', fetchDepartments)
  return <DepartmentField current={current} data={data} error={error} refetch={refetch} />
}
export function DepartmentField({ current, data, error, refetch }) {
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
