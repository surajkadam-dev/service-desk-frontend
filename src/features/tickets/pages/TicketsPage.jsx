import { Link, useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Feedback from '@/components/feedback/Feedback'
import PageHeader from '@/components/common/PageHeader'
import Pagination from '@/components/tables/Pagination'
import { useMeQuery } from '@/features/auth/authApi'
import { useTicketsQuery } from '../api/ticketApi'
import { queues, STATUSES, PRIORITIES, ticketError } from '../workflow'
import QueueFilters from '../components/QueueFilters'
import TicketTable from '../components/TicketTable'

function readParams(search) {
  const pick = (key, values) => values.find((value) => value === search.get(key))
  return {
    page: Math.min(100000, Math.max(0, parseInt(search.get('page')) || 0)),
    size: 20,
    status: pick('status', STATUSES),
    priority: pick('priority', PRIORITIES),
    q: search.get('q')?.slice(0, 150) || undefined,
    sort: pick('sort', ['id', 'title', 'createdAt', 'updatedAt']) ?? 'id',
    direction: search.get('direction') === 'asc' ? 'asc' : 'desc',
  }
}
export default function TicketsPage() {
  const { data: user } = useMeQuery()
  const [search, setSearch] = useSearchParams()
  const options = queues(user.role)
  const scope =
    Object.keys(options).find((key) => key === search.get('scope')) ?? Object.keys(options)[0]
  const params = readParams(search)
  const {
    currentData: data,
    isError,
    error,
    refetch,
    isFetching,
  } = useTicketsQuery(
    { scope, params, role: user.role },
    { refetchOnMountOrArgChange: true, refetchOnFocus: true },
  )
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
        {isError ? (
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
