import { z } from 'zod'
import { useAvailabilityMutation } from './organisationApi'
import Panel from '@/components/common/Panel'
import Editor from '@/components/forms/Editor'
import Control from '@/components/forms/Control'
const schema = z.object({
  status: z.enum(['yes', 'no'], { error: 'Choose your availability.' }),
})
export default function Availability() {
  const [save] = useAvailabilityMutation()
  return (
    <Panel label="Set availability" primary>
      {(close) => (
        <Editor
          schema={schema}
          defaults={{ status: '' }}
          save={({ status }) => save(status === 'yes')}
          close={close}
          success="Availability updated"
        >
          <Control name="status" label="Availability for new assignments">
            <option value="">Choose a setting</option>
            <option value="yes">Available</option>
            <option value="no">Unavailable</option>
          </Control>
        </Editor>
      )}
    </Panel>
  )
}
