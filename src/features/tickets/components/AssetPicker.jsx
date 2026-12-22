import { useState } from 'react'
import { fetchTicketAssets } from '@/store/slices/ticketSlice'
import useTicketRead from '@/features/tickets/useTicketRead'

import { useMemo } from 'react'
import { Button } from '@/components/ui/button'
import Pagination from '@/components/tables/Pagination'

export default function AssetPicker({ user, onChange }) {
  const [page, setPage] = useState(0)
  const [q, setQuery] = useState('')
  const [selection, setSelection] = useState(null)
  const args = useMemo(() => ({ page, q }), [page, q])
  const {
    data: currentData,
    error,
    refetch,
  } = useTicketRead('assets', fetchTicketAssets, args)
  const owned = currentData?.filter(
    (asset) => asset.owner_id === user.id && asset.status === 'ASSIGNED',
  )
  function select(asset) {
    setSelection(asset)
    onChange(asset?.id ?? null)
  }
  return (
    <details className="rounded-md border p-4">
      <summary className="cursor-pointer font-medium">
        {selection ? 'Linked asset · ' + selection.tag : 'Link an asset (optional)'}
      </summary>
      {selection ? (
        <Button className="mt-3" variant="outline" type="button" onClick={() => select(null)}>
          Remove link
        </Button>
      ) : (
        <>
          <input
            aria-label="Find an assigned asset"
            className="desk-control my-3 w-full"
            placeholder="Asset tag or name"
            value={q}
            onChange={(e) => {
              setPage(0)
              setQuery(e.target.value)
            }}
          />
          {error ? (
            <Button type="button" variant="outline" onClick={refetch}>
              Retry asset lookup
            </Button>
          ) : !currentData ? (
            <p role="status">Loading assets…</p>
          ) : (
            <>
              {!owned.length && (
                <p className="pb-3 text-muted-foreground">
                  No assets assigned to you on this page.
                </p>
              )}
              {owned.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  className="block w-full p-2 text-left hover:bg-accent"
                  onClick={() => select(asset)}
                >
                  {asset.tag} · {asset.name}
                </button>
              ))}
              {(page > 0 || currentData.length === 50) && (
                <Pagination
                  page={page}
                  hasNext={currentData.length === 50}
                  onChange={setPage}
                />
              )}
            </>
          )}
        </>
      )}
    </details>
  )
}
