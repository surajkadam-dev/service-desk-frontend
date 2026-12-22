import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '@/components/common/PageHeader'
import TicketForm from '@/features/tickets/components/TicketForm'
export default function CreateTicket() {
  const navigate = useNavigate()
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Raise a ticket"
        description="Do not include passwords or access codes."
      >
        <Link className="text-sm text-primary underline" to="/tickets">
          Back to tickets
        </Link>
      </PageHeader>
      <section className="rounded-lg border bg-card p-5 sm:p-7">
        <TicketForm
          onSaved={(ticket) => navigate('/tickets/' + ticket.id, { replace: true })}
        />
      </section>
    </div>
  )
}
