import { useState } from 'react'
import { toast } from 'sonner'
import Feedback from '@/components/feedback/Feedback'
import { Button } from '@/components/ui/button'
import { fetchRecommendations, transitionTicket } from '@/store/slices/ticketSlice'
import useTicketRead from '@/features/tickets/useTicketRead'
import { useSelector, useDispatch } from 'react-redux'

import { ticketError } from '../workflow'

export default function Assignment({ ticket, command, onSaved }) {
  const { data, error, refetch, isFetching } = useTicketRead(
    'recommendations',
    fetchRecommendations,
    ticket.id,
  )
  const [engineerId, select] = useState()
  const dispatch = useDispatch()
  const [failure, setFailure] = useState(null)
  const isLoading = useSelector((state) => state.ticket.transition.loading)
  if (error)
    return (
      <Feedback
        title="Unable to load engineers"
        message={ticketError(error)}
        onRetry={refetch}
      />
    )
  if (!data) return <p role="status">Checking availability…</p>
  const candidates = data.filter((person) => person.id !== ticket.assignedTo)
  async function submit(event) {
    event.preventDefault()
    const result = await dispatch(
      transitionTicket({ id: ticket.id, command, body: { engineerId } }),
    )
    if (transitionTicket.rejected.match(result)) {
      setFailure(result.payload)
      select(undefined)
    } else {
      toast.success('Engineer assigned')
      onSaved()
    }
  }
  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <p>Ranked by the service desk using skills and available capacity.</p>
      {!candidates.length && (
        <Feedback
          title="No eligible engineers"
          message="Check availability again later."
          onRetry={refetch}
        />
      )}
      {candidates.map((person) => (
        <label
          key={person.id}
          className="flex cursor-pointer items-start gap-3 rounded-md border p-4 has-checked:border-primary has-checked:bg-accent"
        >
          <input
            className="mt-1 accent-primary"
            type="radio"
            name="engineer"
            checked={engineerId === person.id}
            onChange={() => select(person.id)}
          />
          <span>
            <strong>
              {person.name} · #{person.id}
            </strong>
            <span className="mt-1 block">
              Score {person.score} · {person.workload} active · {person.remaining} available
            </span>
            {person.matchingSkills && (
              <span className="block">Skill match · {person.matchingSkills}</span>
            )}
            <span className="mt-2 block text-muted-foreground">{person.explanation}</span>
          </span>
        </label>
      ))}
      {failure && (
        <p role="alert" className="text-destructive">
          {ticketError(failure)}
        </p>
      )}
      <Button
        disabled={
          isLoading || isFetching || !candidates.some((person) => person.id === engineerId)
        }
      >
        Confirm assignment
      </Button>
    </form>
  )
}
