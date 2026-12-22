import { z } from 'zod'
import { useDispatch, useSelector } from 'react-redux'
import { updateAvailability } from '@/store/slices/dashboardSlice'
import PersonalSummary from '@/features/dashboard/PersonalSummary'
import Panel from '@/components/common/Panel'
import Editor from '@/components/forms/Editor'
import Control from '@/components/forms/Control'
const schema = z.object({
  status: z.enum(['yes', 'no'], { error: 'Choose your availability.' }),
})
const EngineerDashboard = () => {
  const dispatch = useDispatch()
  const { saving, available } = useSelector((state) => state.dashboard)
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">My workload</h2>
        <div className="flex flex-wrap items-center gap-3">
          {available !== null && (
            <span className="text-sm text-muted-foreground" role="status">
              Last update · {available ? 'Available' : 'Unavailable'}
            </span>
          )}{' '}
          <Panel label="Set availability" primary>
            {(close) => (
              <Editor
                schema={schema}
                defaults={{ status: '' }}
                disabled={saving}
                save={({ status }) => dispatch(updateAvailability(status === 'yes'))}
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
        </div>
      </div>
      <PersonalSummary label="Assigned to me" />
    </section>
  )
}
export default EngineerDashboard
