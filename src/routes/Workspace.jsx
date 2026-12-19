import NotificationButton from '@/features/operations/NotificationButton'
import { Link, useLocation, useOutletContext } from 'react-router-dom'
import { DropdownMenu } from 'radix-ui'
import { UserRound } from 'lucide-react'
import DashboardLayout from '@/layouts/DashboardLayout'
import { Button } from '@/components/ui/button'
import SessionAction from '@/features/auth/SessionAction'
import { navigation } from './navigation'
export default function Workspace() {
  const user = useOutletContext()
  const items = navigation(user.role)
  const { pathname } = useLocation()
  const label = items.find((item) => item.to === pathname)?.label
  const actions = (
    <>
      <NotificationButton />
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button variant="ghost" aria-label="Account menu">
            <UserRound />
            <span className="hidden max-w-44 truncate sm:inline">{user.name}</span>
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            className="z-40 rounded-lg border bg-card p-2 shadow-lg"
          >
            <DropdownMenu.Label className="p-2 text-xs text-muted-foreground">
              {user.role}
            </DropdownMenu.Label>
            {items
              .filter((item) => item.account)
              .map((item) => (
                <DropdownMenu.Item asChild key={item.to}>
                  <Link to={item.to} className="block rounded-md p-2 text-sm focus:bg-accent">
                    {item.label}
                  </Link>
                </DropdownMenu.Item>
              ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <SessionAction />
    </>
  )
  return (
    <DashboardLayout
      key={user.role}
      items={items}
      crumbs={
        pathname.startsWith('/tickets/')
          ? [{ label: 'Tickets', to: '/tickets' }, { label: label ?? 'Ticket details' }]
          : [{ label }]
      }
      headerActions={actions}
    />
  )
}
