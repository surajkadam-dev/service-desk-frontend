import { useState } from 'react'
import Panel from '@/components/common/Panel'
import Control from '@/components/forms/Control'
import Editor from '@/components/forms/Editor'
import { label } from '@/features/tickets/workflow'
import PersonPicker from './PersonPicker'

import { useDispatch } from 'react-redux'
import { moveAsset } from '@/store/slices/assetSlice'
import { MOVES, movementSchema } from './schemas'

function MovementForm({ row, close }) {
  const choices = MOVES[row.status]
  const [action, setAction] = useState(choices[0])
  const dispatch = useDispatch()
  return (
    <>
      <label className="text-sm font-medium">
        Action
        <select
          className="desk-control mt-1 w-full"
          value={action}
          onChange={(event) => setAction(event.target.value)}
        >
          {choices.map((value) => (
            <option key={value} value={value}>
              {label(value)}
            </option>
          ))}
        </select>
      </label>
      <Editor
        key={action}
        defaults={{
          ticketId: '',
          note: '',
          maintenanceDate: '',
          cost: '',
          ownerId: '',
          engineerId: '',
        }}
        schema={movementSchema(action)}
        save={(values) => dispatch(moveAsset({ ...values, id: row.id, action }))}
        close={close}
        submit={'Confirm ' + label(action).toLowerCase()}
        conflict="The asset or owner is no longer eligible. Review the current status."
      >
        {['ASSIGN', 'TRANSFER'].includes(action) && <PersonPicker exclude={row.owner_id} />}
        {action === 'RETIRE' && (
          <p className="text-destructive">
            Retirement is permanent. This asset cannot be edited or moved again.
          </p>
        )}
        {action === 'RETURN' && (
          <p>Return the asset to available inventory and remove its owner.</p>
        )}
        {action === 'MAINTENANCE' && (
          <>
            <p>Maintenance clears the current owner.</p>
            <PersonPicker engineers />
            <Control
              type="date"
              name="maintenanceDate"
              label="Maintenance date (defaults to today)"
            />
            <Control inputMode="decimal" name="cost" label="Maintenance cost" />
          </>
        )}
        <Control type="number" name="ticketId" label="Related ticket ID (optional)" min="1" />
        <Control
          type="textarea"
          name="note"
          label={action === 'MAINTENANCE' ? 'Maintenance note (required)' : 'Note'}
        />
      </Editor>
    </>
  )
}
export default function Movement({ row }) {
  return (
    <Panel label="Move" title={row.tag + ' · ' + label(row.status)}>
      {(close) => <MovementForm row={row} close={close} />}
    </Panel>
  )
}
