import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from '@/components/ui/sheet'
export default function Panel({ label, title, primary = false, children }) {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="sm" variant={primary ? 'default' : 'outline'}>
          {label}
        </Button>
      </SheetTrigger>
      <SheetContent
        aria-describedby={undefined}
        className="w-full overflow-y-auto bg-card p-6 sm:max-w-lg"
      >
        <SheetTitle className="break-words pr-8">{title ?? label}</SheetTitle>
        {typeof children === 'function' ? children(() => setOpen(false)) : children}
      </SheetContent>
    </Sheet>
  )
}
