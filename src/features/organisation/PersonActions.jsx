import { z } from 'zod'
import { useWatch } from 'react-hook-form'
import Panel from '@/components/common/Panel'
import Editor from '@/components/forms/Editor'
import Control from '@/components/forms/Control'
import { optionalId } from '@/components/forms/validation'
import { DepartmentField } from './DepartmentSelect'
import { useDispatch } from 'react-redux'
import { changeRole, updateAccount } from '@/store/slices/employeeSlice'

const roleSchema = z.object({ role: z.enum(['ADMIN', 'ENGINEER', 'EMPLOYEE']) })
export function RoleEditor({ row }) {
  const dispatch = useDispatch()
  return (
    <Panel label="Change role" title={'Change role · ' + row.name}>
      {(close) => (
        <Editor
          schema={roleSchema}
          defaults={{ role: row.role }}
          save={(values) => dispatch(changeRole({ id: row.id, ...values }))}
          close={close}
          submit="Confirm role change"
          conflict="Keep an active administrator and reassign outstanding engineer tickets before changing roles."
        >
          <p>Changes apply to existing sessions immediately.</p>
          <Control name="role" label="Role">
            {['EMPLOYEE', 'ENGINEER', 'ADMIN'].map((role) => (
              <option key={role}>{role}</option>
            ))}
          </Control>
        </Editor>
      )}
    </Panel>
  )
}
const accountSchema = z.object({ active: z.boolean(), departmentId: optionalId })
function AccessWarning() {
  const active = useWatch({ name: 'active' })
  return active ? null : (
    <p role="alert" className="text-warning">
      Saving an inactive account ends its sessions and prevents sign-in.
    </p>
  )
}
export function AccountEditor({ row, departmentQuery }) {
  const dispatch = useDispatch()
  return (
    <Panel label="Account" title={row.name + ' · #' + row.id}>
      {(close) => (
        <Editor
          schema={accountSchema}
          defaults={{ active: !!row.active, departmentId: row.department_id ?? '' }}
          save={(values) => dispatch(updateAccount({ id: row.id, ...values }))}
          close={close}
          submit="Confirm account changes"
          conflict="Check the department, active assignments and last administrator restriction."
        >
          <DepartmentField
            current={row.department_id}
            data={departmentQuery.currentData}
            error={departmentQuery.error}
            refetch={departmentQuery.refetch}
          />
          <Control name="active" type="checkbox" label="Account active" />
          <AccessWarning />
        </Editor>
      )}
    </Panel>
  )
}
