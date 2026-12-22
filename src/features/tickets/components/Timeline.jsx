import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import Feedback from '@/components/feedback/Feedback'
import Pagination from '@/components/tables/Pagination'
import { addComment, fetchTicketHistory } from '@/store/slices/ticketSlice'
import useTicketRead from '@/features/tickets/useTicketRead'
import { useSelector, useDispatch } from 'react-redux'
import { useMemo } from 'react'
import { requiredText } from '../schemas'
import { label, ticketError, timestamp } from '../workflow'

function Composer({ id, internalAllowed, onPosted }) {
  const [internal, setInternal] = useState(false)
  const [validation, setValidation] = useState('')
  const dispatch = useDispatch()
  const [error, setError] = useState(null)
  const isLoading = useSelector((state) => state.ticket.comment.loading)
  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const result = requiredText(2000).safeParse(form.elements.comment.value)
    if (!result.success) {
      setValidation('Enter a comment of up to 2,000 characters.')
      return
    }
    setValidation('')
    const response = await dispatch(
      addComment({
        id,
        body: { text: result.data, internal: internalAllowed && internal },
      }),
    )
    if (response.error) setError(response.payload)
    else {
      setError(null)
      form.reset()
      setInternal(false)
      onPosted()
      toast.success(internal ? 'Internal note saved' : 'Comment posted')
    }
  }
  return (
    <form onSubmit={submit} className="my-4 space-y-3">
      <label className="block font-medium">
        {internal ? 'Internal note' : 'Comment visible to ticket participants'}
        <textarea
          name="comment"
          maxLength={2000}
          rows={3}
          disabled={isLoading}
          className="desk-control mt-2 w-full font-normal"
        />
      </label>
      {internalAllowed && (
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            disabled={isLoading}
            checked={internal}
            onChange={(event) => setInternal(event.target.checked)}
          />
          Internal · administrators and assigned engineer only
        </label>
      )}
      {(validation || error) && (
        <p role="alert" className="text-destructive">
          {validation || ticketError(error)}
        </p>
      )}
      <Button disabled={isLoading}>{internal ? 'Save internal note' : 'Post comment'}</Button>
    </form>
  )
}
export default function Timeline({ id, internalAllowed }) {
  const [page, setPage] = useState(0)
  const args = useMemo(() => ({ id, page, internalAllowed }), [id, page, internalAllowed])
  const { data: events, error, refetch } = useTicketRead('history', fetchTicketHistory, args)
  return (
    <section className="rounded-lg border bg-card p-5 text-sm">
      <h2 className="text-lg font-semibold">Activity</h2>
      <Composer id={id} internalAllowed={internalAllowed} onPosted={() => setPage(0)} />
      {error ? (
        <Feedback title="Unable to load activity" onRetry={refetch} />
      ) : !events ? (
        <p role="status">Loading activity…</p>
      ) : (
        <>
          {!events.length && <p className="py-4">No entries on this page.</p>}
          <ol>
            {events.map((event) => (
              <li className="border-t py-4" key={event.id}>
                <div className="flex flex-wrap justify-between gap-2">
                  <strong className={event.action === 'INTERNAL_NOTE' ? 'text-warning' : ''}>
                    {label(event.action)} · {event.actor ? 'User #' + event.actor : 'System'}
                  </strong>
                  <span className="text-muted-foreground">{timestamp(event.created_at)}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words">{event.note}</p>
              </li>
            ))}
          </ol>
          {(page > 0 || events.length === 50) && (
            <Pagination page={page} hasNext={events.length === 50} onChange={setPage} />
          )}
        </>
      )}
    </section>
  )
}
