import { z } from 'zod'
import { useWatch } from 'react-hook-form'
import Panel from '@/components/common/Panel'
import Editor from '@/components/forms/Editor'
import Control from '@/components/forms/Control'
import { optionalId } from '@/components/forms/validation'
import DepartmentSelect from './DepartmentSelect'
import { useRoleMutation, useAccountMutation } from './organisationApi'

const roleSchema = z.object({ role: z.enum(['ADMIN', 'ENGINEER', 'EMPLOYEE']) })
export function RoleEditor({ row }) {
  const [save] = useRoleMutation()
  return (
    <Panel label="Change role" title={'Change role · ' + row.name}>
      {(close) => (
        <Editor
          schema={roleSchema}
          defaults={{ role: row.role }}
          save={(values) => save({ id: row.id, ...values })}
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
export function AccountEditor({ row }) {
  const [save] = useAccountMutation()
  return (
    <Panel label="Account" title={row.name + ' · #' + row.id}>
      {(close) => (
        <Editor
          schema={accountSchema}
          defaults={{ active: !!row.active, departmentId: row.department_id ?? '' }}
          save={(values) => save({ id: row.id, ...values })}
          close={close}
          submit="Confirm account changes"
          conflict="Check the department, active assignments and last administrator restriction."
        >
          <DepartmentSelect current={row.department_id} />
          <Control name="active" type="checkbox" label="Account active" />
          <AccessWarning />
        </Editor>
      )}
    </Panel>
  )
}
