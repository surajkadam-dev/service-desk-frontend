import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DropdownMenu } from 'radix-ui'
import { Menu, PanelLeft, ChevronDown, ChevronRight, UserRound } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from './ui/sheet'
import { Button } from './ui/button'
import Sidebar from './Sidebar'
import NotificationButton from '@/features/operations/NotificationButton'
import SessionAction from '@/features/auth/SessionAction'

const AccountMenu = ({ user, items }) => (
  <DropdownMenu.Root>
    <DropdownMenu.Trigger asChild>
      <Button variant="ghost" className="px-2" aria-label="Account menu">
        <UserRound />
        <span className="hidden max-w-36 truncate md:block">{user.name}</span>
        <ChevronDown className="hidden sm:block" />
      </Button>
    </DropdownMenu.Trigger>
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        align="end"
        sideOffset={8}
        collisionPadding={12}
        className="z-40 w-60 rounded-lg border bg-card p-1.5 shadow-lg"
      >
        <DropdownMenu.Label className="px-3 py-2">
          <span className="block truncate text-sm font-semibold">{user.name}</span>
          <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
          <span className="mt-2 block text-xs font-medium text-primary">{user.role}</span>
        </DropdownMenu.Label>
        <DropdownMenu.Separator className="my-1 border-t" />
        {items
          .filter((item) => item.account)
          .map(({ to, label, icon: Icon }) => (
            <DropdownMenu.Item key={to} asChild>
              <Link
                to={to}
                className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm data-[highlighted]:bg-accent"
              >
                <Icon size={16} />
                {label}
              </Link>
            </DropdownMenu.Item>
          ))}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  </DropdownMenu.Root>
)

const Navbar = ({ user, items, compact, onToggle, crumbs }) => {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-20 flex min-h-16 items-center gap-1 border-b bg-card px-2 sm:gap-3 sm:px-5">
      <Button
        className="hidden lg:inline-flex"
        variant="ghost"
        size="icon"
        aria-controls="desktop-navigation"
        aria-label={compact ? 'Expand navigation' : 'Collapse navigation'}
        aria-expanded={!compact}
        onClick={onToggle}
      >
        <PanelLeft />
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            className="lg:hidden"
            variant="ghost"
            size="icon"
            aria-label="Open navigation"
          >
            <Menu />
          </Button>
        </SheetTrigger>
        <SheetContent
          side="left"
          aria-describedby={undefined}
          className="w-[min(85vw,18rem)] gap-0 bg-rail p-0 text-white"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <Sidebar items={items} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
        {crumbs.map(({ to, label }) =>
          to ? (
            <Link
              key={to}
              className="hidden shrink-0 items-center gap-2 text-muted-foreground hover:underline sm:flex"
              to={to}
            >
              {label}
              <ChevronRight size={14} />
            </Link>
          ) : (
            <span key={label} className="truncate font-medium" aria-current="page">
              {label}
            </span>
          ),
        )}
      </nav>
      {user && (
        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          <NotificationButton />
          <AccountMenu user={user} items={items} />
          <SessionAction />
        </div>
      )}
    </header>
  )
}
export default Navbar
