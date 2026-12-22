import Panel from '@/components/common/Panel'
import Editor from '@/components/forms/Editor'
import Control from '@/components/forms/Control'
import DepartmentSelect from '@/features/organisation/DepartmentSelect'

import { useDispatch } from 'react-redux'
import { saveAsset } from '@/store/slices/assetSlice'
import { assetSchema, TYPES } from './schemas'
export default function AssetEditor({ row = {} }) {
  const dispatch = useDispatch()
  const defaults = {
    tag: row.tag ?? '',
    name: row.name ?? '',
    type: row.asset_type ?? 'OTHER',
    manufacturer: row.manufacturer ?? '',
    model: row.model ?? '',
    serialNumber: row.serial_number ?? '',
    location: row.location ?? '',
    cost: String(row.cost ?? ''),
    purchased: row.purchased?.slice(0, 10) ?? '',
    warranty: row.warranty?.slice(0, 10) ?? '',
    departmentId: row.department_id ?? '',
  }
  return (
    <Panel
      primary={!row.id}
      label={row.id ? 'Edit' : 'Register asset'}
      title={row.id ? 'Edit ' + row.tag : 'Register asset'}
    >
      {(close) => (
        <Editor
          schema={assetSchema}
          defaults={defaults}
          close={close}
          save={(values) => dispatch(saveAsset({ ...values, id: row.id }))}
          conflict="Check for duplicate tags or serial numbers and confirm that the asset has not been retired."
        >
          <Control name="tag" label="Asset tag" />
          <Control name="name" label="Asset name" />
          <Control name="type" label="Type">
            {TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </Control>
          <div className="grid gap-3 sm:grid-cols-2">
            <Control name="manufacturer" label="Manufacturer" />
            <Control name="model" label="Model" />
          </div>
          <Control name="serialNumber" label="Serial number" />
          <DepartmentSelect current={row.department_id} />
          <Control name="location" label="Location" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Control name="purchased" type="date" label="Purchase date" />
            <Control name="warranty" type="date" label="Warranty expiry" />
          </div>
          <Control name="cost" label="Purchase cost" inputMode="decimal" />
        </Editor>
      )}
    </Panel>
  )
}
