import { Link } from 'react-router-dom'
import Feedback from '@/components/feedback/Feedback'
import { useDispatch, useSelector } from 'react-redux'
import { fetchRecentTickets } from '@/store/slices/dashboardSlice'
import { queues, timestamp } from '@/features/tickets/workflow'
import Badge from '@/features/tickets/components/Badge'
export default function RecentTickets({ role }) {
  const scope = Object.keys(queues(role))[0]
  const dispatch = useDispatch()
  const { data: tickets, error } = useSelector((state) => state.dashboard.recent)
  if (error)
    return (
      <Feedback
        title="Unable to load recent tickets"
        onRetry={() => dispatch(fetchRecentTickets())}
      />
    )
  return (
    <section className="rounded-lg border bg-card">
      <div className="flex flex-wrap justify-between gap-2 border-b p-4">
        <h2 className="font-semibold">{queues(role)[scope]} · recently updated</h2>
        <Link className="text-sm font-semibold text-primary underline" to="/tickets">
          View queue
        </Link>
      </div>
      {!tickets ? (
        <p className="p-4" role="status">
          Loading tickets…
        </p>
      ) : !tickets?.length ? (
        <p className="p-4 text-muted-foreground">No tickets in this queue.</p>
      ) : (
        <ul className="divide-y">
          {tickets.map((ticket) => (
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
