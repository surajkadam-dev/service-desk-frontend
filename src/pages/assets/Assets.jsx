import { useSearchParams } from 'react-router-dom'
import PageHeader from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import Records from '@/components/tables/Records'
import { column } from '@/components/tables/columns'
import { useSelector } from 'react-redux'
import { label } from '@/features/tickets/workflow'
import useRecords from '@/utils/useRecords'
import { useMemo } from 'react'
import { fetchAssets } from '@/store/slices/assetSlice'
import AssetEditor from '@/features/assets/AssetEditor'
import Movement from '@/features/assets/Movement'
import AssetDetails from '@/features/assets/AssetDetails'
import { MOVES, calendar } from '@/features/assets/schemas'
export default function Assets() {
  const user = useSelector((state) => state.user.user)
  const admin = user.role === 'ADMIN'
  const [params, setParams] = useSearchParams()
  const page = Math.max(0, Math.min(100000, parseInt(params.get('page')) || 0))
  const q = params.get('q') ?? ''
  const status = Object.hasOwn(MOVES, params.get('status')) ? params.get('status') : ''
  const filters = useMemo(() => ({ page, q, status }), [page, q, status])
  const query = useRecords('asset', 'list', fetchAssets, filters)
  const columns = [
    column('tag', 'Tag'),
    column('name', 'Asset'),
    column('asset_type', 'Type'),
    column('status', 'Status', (row) => label(row.status)),
    column('owner_id', 'Owner ID'),
    column('warranty', 'Warranty', (row) => calendar(row.warranty)),
    column('coverage', 'Coverage'),
    column('actions', 'Actions', (row) => (
      <div className="flex gap-2">
        <AssetDetails row={row} admin={admin} />
        {admin && MOVES[row.status]?.length > 0 && (
          <>
            <AssetEditor row={row} />
            <Movement row={row} />
          </>
        )}
      </div>
    )),
  ]
  return (
    <>
      <PageHeader title={user.role === 'EMPLOYEE' ? 'My assets' : 'Asset inventory'}>
        {admin && <AssetEditor />}
      </PageHeader>
      <form
        className="mb-4 flex flex-wrap gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setParams({ q: event.currentTarget.elements.searchAsset.value.trim(), status })
        }}
      >
        <input
          key={q}
          name="searchAsset"
          aria-label="Find asset"
          defaultValue={q}
          placeholder="Asset tag or name"
          className="desk-control"
        />
        <Button variant="outline">Search</Button>
        <select
          aria-label="Asset status"
          className="desk-control"
          value={status}
          onChange={(event) => setParams({ q, status: event.target.value })}
        >
          <option value="">All statuses</option>
          {Object.keys(MOVES).map((key) => (
            <option key={key} value={key}>
              {label(key)}
            </option>
          ))}
        </select>
      </form>
      <Records
        query={query}
        title="assets"
        columns={columns}
        page={page}
        onPage={(next) => setParams({ page: String(next), q, status })}
      />
    </>
  )
}
