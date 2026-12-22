import { z } from 'zod'
import Panel from '@/components/common/Panel'
import PageHeader from '@/components/common/PageHeader'
import Editor from '@/components/forms/Editor'
import Control from '@/components/forms/Control'
import { required } from '@/components/forms/validation'
import Records from '@/components/tables/Records'
import { column, activeText } from '@/components/tables/columns'
import useRecords from '@/utils/useRecords'
import { useDispatch } from 'react-redux'
import { fetchDepartments, saveDepartment } from '@/store/slices/departmentSlice'
const schema = z.object({
  name: required(100),
  code: required(32),
  description: z.string().max(500),
  active: z.boolean(),
})
function Department({ row }) {
  const dispatch = useDispatch()
  return (
    <Panel primary={!row} label={row ? 'Edit' : 'Add department'} title={row?.name}>
      {(close) => (
        <Editor
          schema={schema}
          defaults={{
            name: row?.name ?? '',
            code: row?.code ?? '',
            description: row?.description ?? '',
            active: row?.active ?? true,
          }}
          save={(values) => dispatch(saveDepartment({ ...values, id: row?.id }))}
          close={close}
          conflict="Choose a unique department name and code."
        >
          <Control name="name" label="Department name" />
          <Control name="code" label="Code" />
          <Control type="textarea" name="description" label="Description" />
          <Control type="checkbox" name="active" label="Active" />
        </Editor>
      )}
    </Panel>
  )
}
export default function Departments() {
  const query = useRecords('department', 'list', fetchDepartments)
  return (
    <>
      <PageHeader title="Departments">
        <Department />
      </PageHeader>
      <Records
        title="departments"
        query={query}
        columns={[
          column('id', 'ID'),
          column('name', 'Department'),
          column('code', 'Code'),
          column('description', 'Description', (row) => (
            <p className="max-w-sm whitespace-normal break-words">{row.description}</p>
          )),
          column('active', 'Status', activeText),
          column('edit', 'Actions', (row) => <Department row={row} />),
        ]}
      />
    </>
  )
}
