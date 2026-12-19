import { Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useUnreadQuery } from './operationsApi'
export default function NotificationButton() {
  const { data } = useUnreadQuery(undefined, {
    refetchOnFocus: true,
    refetchOnReconnect: true,
    pollingInterval: 60000,
    skipPollingIfUnfocused: true,
  })
  const count = typeof data === 'number' ? data : null
  return (
    <Link
      className="relative p-2 text-primary"
      to="/notifications"
      aria-label={count === null ? 'Notifications' : 'Notifications, ' + count + ' unread'}
    >
      <Bell size={19} />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 rounded-full bg-primary px-1 text-xs text-white">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  )
}
