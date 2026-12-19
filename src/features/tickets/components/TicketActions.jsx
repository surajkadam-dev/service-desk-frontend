import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import ActionDialog from './ActionDialog'
import Assignment from './Assignment'
import TicketForm from './TicketForm'
const commands = {
  start: 'Start work',
  resolve: 'Resolve ticket',
  hold: 'Put on hold',
  resume: 'Resume work',
  close: 'Close ticket',
  reopen: 'Reopen ticket',
  cancel: 'Cancel ticket',
}
function Editor({ ticket, command, title }) {
  const [open, setOpen] = useState(false)
  function close() {
    setOpen(false)
  }
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant={command === 'edit' ? 'outline' : 'default'}>{title}</Button>
      </SheetTrigger>
      <SheetContent
        aria-describedby={undefined}
        className="w-full overflow-y-auto p-6 sm:max-w-lg"
      >
        <SheetTitle>
          {title} · {ticket.number}
        </SheetTitle>
        {command === 'edit' ? (
          <TicketForm ticket={ticket} onSaved={close} />
        ) : (
          <Assignment ticket={ticket} command={command} onSaved={close} />
        )}
      </SheetContent>
    </Sheet>
  )
}
export default function TicketActions({ ticket, allowed }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries({
        edit: 'Edit ticket',
        assign: 'Assign engineer',
        reassign: 'Reassign engineer',
      }).map(
        ([command, title]) =>
          allowed[command] && (
            <Editor key={command} ticket={ticket} command={command} title={title} />
          ),
      )}
      {Object.entries(commands).map(
        ([action, title]) =>
          allowed[action] && (
            <ActionDialog key={action} ticket={ticket} action={action} title={title} />
          ),
      )}
    </div>
  )
}
