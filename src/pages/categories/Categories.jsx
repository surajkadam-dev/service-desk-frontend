import { useState } from 'react'
import { z } from 'zod'
import Panel from '@/components/common/Panel'
import Views from '@/components/common/Views'
import PageHeader from '@/components/common/PageHeader'
import Editor from '@/components/forms/Editor'
import Control from '@/components/forms/Control'
import Records from '@/components/tables/Records'
import { column, activeText } from '@/components/tables/columns'
import useRecords from '@/utils/useRecords'
import { useDispatch } from 'react-redux'
import { fetchCatalogue, saveCode } from '@/store/slices/categorySlice'
const schema = z.object({
  code: z
    .string()
    .trim()
    .regex(
      /^[A-Z][A-Z0-9_]{0,49}$/,
      'Start with a capital letter. Use up to 50 capital letters, digits or underscores.',
    ),
})
function CodeEditor({ kind, row }) {
  const dispatch = useDispatch()
  if (kind === 'CATEGORY' && row?.code === 'OTHER') return 'Required'
  const action = row ? (row.active ? 'Deactivate' : 'Activate') : 'Add code'
  return (
    <Panel primary={!row} label={action} title={action + ' · ' + (row?.code ?? kind)}>
      {(close) => (
        <Editor
          schema={schema}
          defaults={{ code: row?.code ?? '' }}
          close={close}
          submit={action}
          save={({ code }) => dispatch(saveCode({ kind, code, active: !row?.active }))}
        >
          {row ? (
            <p>Confirm this change to the {kind.toLowerCase()} catalogue.</p>
          ) : (
            <>
              <Control name="code" label="Code" />
              <p>Adding an existing code activates it.</p>
            </>
          )}
        </Editor>
      )}
    </Panel>
  )
}
export default function Categories() {
  const [kind, setKind] = useState('CATEGORY')
  const query = useRecords('category', 'list', fetchCatalogue, kind)
  return (
    <>
      <PageHeader title="Skills and categories">
        <CodeEditor key={kind} kind={kind} />
      </PageHeader>
      <Views
        options={{ CATEGORY: 'Ticket categories', SKILL: 'Technical skills' }}
        value={kind}
        onChange={setKind}
      />
      <Records
        query={query}
        title="catalogue"
        columns={[
          column('code', 'Code'),
          column('active', 'Status', activeText),
          column('edit', 'Actions', (row) => <CodeEditor kind={kind} row={row} />),
        ]}
      />
    </>
  )
}
