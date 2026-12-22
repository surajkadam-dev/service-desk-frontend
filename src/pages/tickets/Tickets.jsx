import { Link, useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Feedback from '@/components/feedback/Feedback'
import PageHeader from '@/components/common/PageHeader'
import Pagination from '@/components/tables/Pagination'
import { fetchTickets } from '@/store/slices/ticketSlice'
import useTicketRead from '@/features/tickets/useTicketRead'
import { useSelector } from 'react-redux'
import { useMemo } from 'react'
import { queues, STATUSES, PRIORITIES, ticketError } from '@/features/tickets/workflow'
import QueueFilters from '@/features/tickets/components/QueueFilters'
import TicketTable from '@/features/tickets/components/TicketTable'

function readParams(search) {
  const pick = (key, values) => values.find((value) => value === search.get(key))
  return {
    page: Math.min(100000, Math.max(0, parseInt(search.get('page')) || 0)),
    size: Number(pick('size', ['10', '20', '50', '100']) ?? 20),
    status: pick('status', STATUSES),
    priority: pick('priority', PRIORITIES),
    q: search.get('q')?.slice(0, 150) || undefined,
    sort: pick('sort', ['id', 'title', 'createdAt', 'updatedAt']) ?? 'id',
    direction: search.get('direction') === 'asc' ? 'asc' : 'desc',
  }
}
export default function Tickets() {
  const user = useSelector((state) => state.user.user)
  const [search, setSearch] = useSearchParams()
  const options = queues(user.role)
  const scope =
    Object.keys(options).find((key) => key === search.get('scope')) ?? Object.keys(options)[0]
  const args = useMemo(() => ({ scope, params: readParams(search) }), [scope, search])
  const { params } = args
  const { data, error, refetch, isFetching } = useTicketRead('list', fetchTickets, args)
  function update(changes) {
    const next = new URLSearchParams(search)
    for (const [key, value] of Object.entries({ page: 0, ...changes })) {
      if (value) next.set(key, String(value))
      else next.delete(key)
    }
    setSearch(next)
  }
  return (
    <>
      <PageHeader title="Tickets" description={options[scope]}>
        <Button asChild>
          <Link to="/tickets/new">
            <Plus />
            Raise ticket
          </Link>
        </Button>
      </PageHeader>
      <section
        className="min-w-0 overflow-hidden rounded-lg border bg-card"
        aria-busy={isFetching}
      >
        {Object.keys(options).length > 1 && (
          <div className="flex gap-2 border-b px-4 pt-2">
            {Object.entries(options).map(([key, title]) => (
              <button
                key={key}
                aria-pressed={scope === key}
                onClick={() => setSearch({ scope: key })}
                className="border-b-2 border-transparent px-3 py-3 text-sm font-semibold aria-pressed:border-primary aria-pressed:text-primary"
              >
                {title}
              </button>
            ))}
          </div>
        )}
        <QueueFilters key={scope + ':' + (params.q ?? '')} params={params} update={update} />
        <div className="flex justify-end px-4 py-2 text-sm">
          <label>
            Tickets per page{' '}
            <select
              className="desk-control"
              value={params.size}
              onChange={(event) => update({ size: event.target.value })}
            >
              {[10, 20, 50, 100].map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>
          </label>
        </div>
        {error ? (
          <Feedback
            title="Unable to load tickets"
            message={ticketError(error)}
            onRetry={refetch}
          />
        ) : !data ? (
          <p role="status" className="p-6">
            Loading tickets…
          </p>
        ) : (
          <>
            {data.items.length ? (
              <TicketTable rows={data.items} params={params} update={update} />
            ) : (
              <Feedback
                title="No tickets found"
                message="Check the filters or select another page."
              />
            )}
            <Pagination
              page={params.page}
              total={data.total}
              hasNext={(params.page + 1) * params.size < data.total}
              onChange={(page) => update({ page })}
            />
          </>
        )}
      </section>
    </>
  )
}
