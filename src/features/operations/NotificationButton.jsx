import { useState } from 'react'
import { Bell, ArrowRight } from 'lucide-react'
import { Popover } from 'radix-ui'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { timestamp, label } from '@/features/tickets/workflow'
import useRecords from '@/utils/useRecords'
import { useSelector } from 'react-redux'
import { useMatch } from 'react-router-dom'
import { fetchUnreadCount, fetchNotificationPreview } from '@/store/slices/notificationSlice'

const NotificationButton = () => {
  const [open, setOpen] = useState(false)
  const { currentData: data } = useRecords('notification', 'unread', fetchUnreadCount)
  const count = typeof data === 'number' ? data : null
  const inbox = useSelector((state) => state.notification.inbox)
  const onFirstPage = useMatch('/notifications') && inbox.key === '0' && !inbox.error
  const preview = useRecords(
    'notification',
    'preview',
    fetchNotificationPreview,
    undefined,
    open && !onFirstPage,
  )
  const rows = onFirstPage ? inbox.data : preview.currentData
  const { error, refetch } = preview
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative text-primary"
          aria-label={count === null ? 'Notifications' : 'Notifications, ' + count + ' unread'}
        >
          <Bell className="size-5" />
          {count > 0 && (
            <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-primary px-1 text-xs text-white">
              {count > 99 ? '99+' : count}
            </span>
          )}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={10}
          collisionPadding={12}
          aria-label="Recent notifications"
          className="z-40 flex max-h-[min(30rem,var(--radix-popover-content-available-height))] w-[min(22rem,calc(100vw-1.5rem))] flex-col rounded-lg border bg-card text-sm shadow-lg"
        >
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="font-semibold">Notifications</h2>
            {count !== null && <span className="text-xs text-primary">{count} unread</span>}
          </div>
          <div className="min-h-0 overflow-y-auto">
            {error ? (
              <div className="space-y-2 p-4">
                <p role="alert">Unable to load notifications.</p>
                <Button size="sm" variant="outline" onClick={() => refetch()}>
                  Retry
                </Button>
              </div>
            ) : !rows ? (
              <p role="status" className="p-4">
                Loading notifications…
              </p>
            ) : rows.length === 0 ? (
              <p className="p-4 text-muted-foreground">No notifications yet.</p>
            ) : (
              <ul className="divide-y">
                {rows.slice(0, 5).map((row) => (
                  <li key={row.id} className="space-y-1 px-4 py-3">
                    <p className="text-xs text-muted-foreground">
                      {!row.read_at && <strong className="mr-2 text-primary">Unread</strong>}
                      {label(row.action)} · {timestamp(row.created_at)}
                    </p>
                    <p className="line-clamp-2 break-words">{row.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Popover.Close asChild>
            <Link
              className="flex items-center justify-between border-t px-4 py-3 font-medium text-primary hover:bg-accent"
              to="/notifications"
            >
              View all notifications <ArrowRight size={16} />
            </Link>
          </Popover.Close>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
export default NotificationButton
