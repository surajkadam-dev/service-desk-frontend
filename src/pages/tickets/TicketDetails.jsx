import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Feedback from '@/components/feedback/Feedback'
import { fetchTicketDetails } from '@/store/slices/ticketSlice'
import useTicketRead from '@/features/tickets/useTicketRead'
import { useSelector } from 'react-redux'
import { useMemo } from 'react'
import { permissions, ticketError, timestamp, label } from '@/features/tickets/workflow'
import Badge from '@/features/tickets/components/Badge'
import TicketActions from '@/features/tickets/components/TicketActions'
import Timeline from '@/features/tickets/components/Timeline'

function Details({ ticket }) {
  const fields = {
    'Raised by': '#' + ticket.createdBy,
    Engineer: ticket.assignedTo ? '#' + ticket.assignedTo : 'Unassigned',
    Category: label(ticket.category),
    Department: ticket.departmentId ? '#' + ticket.departmentId : '—',
    Asset: ticket.assetId ? '#' + ticket.assetId : '—',
    Created: timestamp(ticket.createdAt),
    Updated: timestamp(ticket.updatedAt),
    'Response due': timestamp(ticket.responseDue),
    'First response': timestamp(ticket.firstResponse),
    'Resolution due': timestamp(ticket.resolutionDue),
    Resolved: timestamp(ticket.resolvedAt),
    Closed: timestamp(ticket.closedAt),
  }
  return (
    <aside className="self-start rounded-lg border bg-card p-5">
      <h2 className="mb-4 font-semibold">Ticket details</h2>
      <dl className="divide-y text-sm">
        {Object.entries(fields).map(([name, value]) => (
          <div className="flex flex-wrap justify-between gap-2 py-3" key={name}>
            <dt className="text-muted-foreground">{name}</dt>
            <dd className="break-all font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}
export default function TicketDetails() {
  const { id } = useParams()
  const { state } = useLocation()
  const user = useSelector((state) => state.user.user)
  const valid = /^[1-9]\d*$/.test(id)
  const args = useMemo(() => ({ id }), [id])
  const {
    data: ticket,
    error,
    refetch,
  } = useTicketRead('details', fetchTicketDetails, args, valid)
  const back = (
    <Link
      className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      to={{ pathname: '/tickets', search: state?.queue ?? '' }}
    >
      <ArrowLeft size={16} />
      Back to tickets
    </Link>
  )
  if (!valid || error)
    return (
      <>
        {back}
        <Feedback
          title="Ticket unavailable"
          message={valid ? ticketError(error) : 'Invalid ticket number.'}
          onRetry={valid ? refetch : undefined}
        />
      </>
    )
  if (!ticket) return <p role="status">Loading ticket…</p>
  const allowed = permissions(ticket, user)
  return (
    <>
      {back}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <span className="font-semibold text-primary">{ticket.number}</span>
        <Badge value={ticket.status} />
        <Badge value={ticket.priority} />
      </div>
      <h1 className="mb-4 break-words text-2xl font-semibold">{ticket.title}</h1>
      <TicketActions key={id} ticket={ticket} allowed={allowed} />
      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <section className="space-y-5 rounded-lg border bg-card p-5">
            {Object.entries({
              Description: ticket.description,
              Resolution: ticket.resolution,
              'Hold reason': ticket.holdReason,
              'Cancellation reason': ticket.cancellationReason,
              'Reopening reason': ticket.reopenReason,
            }).map(
              ([title, value]) =>
                value && (
                  <div key={title}>
                    <h2 className="font-semibold">{title}</h2>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">
                      {value}
                    </p>
                  </div>
                ),
            )}
          </section>
          <Timeline
            key={id + String(allowed.internal)}
            id={id}
            internalAllowed={allowed.internal}
          />
        </div>
        <Details ticket={ticket} />
      </div>
    </>
  )
}
