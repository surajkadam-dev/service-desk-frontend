import { useState } from 'react'
import { Dialog } from 'radix-ui'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { transitionTicket } from '@/store/slices/ticketSlice'

import { useSelector, useDispatch } from 'react-redux'

import { requiredText } from '../schemas'
import { ticketError, transitionPayload } from '../workflow'

function CommandForm({ ticket, action, title, onSaved }) {
  const [validation, setValidation] = useState('')
  const dispatch = useDispatch()
  const [error, setError] = useState(null)
  const isLoading = useSelector((state) => state.ticket.transition.loading)
  const needsText = ['hold', 'cancel', 'reopen', 'resolve'].includes(action)
  const limit = action === 'resolve' ? 4000 : 1000
  async function submit(event) {
    event.preventDefault()
    let text
    if (needsText) {
      const result = requiredText(limit).safeParse(event.currentTarget.elements.details.value)
      if (!result.success) {
        setValidation(result.error.issues[0].message)
        return
      }
      text = result.data
    }
    setValidation('')
    const response = await dispatch(
      transitionTicket({ id: ticket.id, ...transitionPayload(action, text) }),
    )
    if (transitionTicket.rejected.match(response)) setError(response.payload)
    else {
      toast.success(ticket.number + ' updated')
      onSaved()
    }
  }
  return (
    <form onSubmit={submit} className="mt-4 space-y-4">
      {needsText && (
        <label className="block text-sm font-medium">
          {action === 'resolve' ? 'Resolution' : 'Reason'}
          <textarea
            name="details"
            rows={5}
            className="desk-control mt-2 w-full"
            maxLength={limit}
          />
        </label>
      )}
      {(validation || error) && (
        <p role="alert" className="text-sm text-destructive">
          {validation || ticketError(error)}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Dialog.Close asChild>
          <Button variant="outline" type="button">
            Go back
          </Button>
        </Dialog.Close>
        <Button disabled={isLoading} variant={action === 'cancel' ? 'destructive' : 'default'}>
          {title}
        </Button>
      </div>
    </form>
  )
}
export default function ActionDialog({ ticket, action, title }) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button
          variant={['resolve', 'start', 'resume'].includes(action) ? 'default' : 'outline'}
        >
          {title}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[min(92vw,28rem)] -translate-1/2 overflow-y-auto rounded-lg bg-card p-6">
          <Dialog.Title className="text-lg font-semibold">{title}?</Dialog.Title>
          <Dialog.Description className="mt-2 break-words text-sm text-muted-foreground">
            {ticket.number} · {ticket.title}{' '}
            {['close', 'cancel'].includes(action) && 'This action is final.'}
          </Dialog.Description>
          <CommandForm
            ticket={ticket}
            action={action}
            title={title}
            onSaved={() => setOpen(false)}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
