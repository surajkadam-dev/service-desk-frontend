import { Link } from 'react-router-dom'
import Feedback from '@/components/feedback/Feedback'
import { useTicketsQuery } from '@/features/tickets/api/ticketApi'
import { queues, timestamp } from '@/features/tickets/workflow'
import Badge from '@/features/tickets/components/Badge'
export default function RecentTickets({ role }) {
  const scope = Object.keys(queues(role))[0]
  const { currentData, error, refetch } = useTicketsQuery(
    { role, scope, params: { page: 0, size: 5, sort: 'updatedAt', direction: 'desc' } },
    { refetchOnFocus: true, refetchOnMountOrArgChange: true },
  )
  if (error) return <Feedback title="Unable to load recent tickets" onRetry={refetch} />
  return (
    <section className="rounded-lg border bg-card">
      <div className="flex flex-wrap justify-between gap-2 border-b p-4">
        <h2 className="font-semibold">{queues(role)[scope]} · recently updated</h2>
        <Link className="text-sm font-semibold text-primary underline" to="/tickets">
          View queue
        </Link>
      </div>
      {!currentData ? (
        <p className="p-4" role="status">
          Loading tickets…
        </p>
      ) : !currentData.items?.length ? (
        <p className="p-4 text-muted-foreground">No tickets in this queue.</p>
      ) : (
        <ul className="divide-y">
          {currentData.items.map((ticket) => (
            <li key={ticket.id}>
              <Link
                className="flex flex-wrap items-center gap-3 p-4 text-sm hover:bg-accent"
                to={'/tickets/' + ticket.id}
              >
                <span className="font-semibold text-primary">{ticket.number}</span>
                <span className="min-w-0 flex-1 basis-52 break-words">{ticket.title}</span>
                <Badge value={ticket.status} />
                <Badge value={ticket.priority} />
                <span className="text-muted-foreground">{timestamp(ticket.updatedAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
