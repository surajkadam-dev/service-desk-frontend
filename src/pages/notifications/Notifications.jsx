import { useState } from 'react'
import { toast } from 'sonner'
import PageHeader from '@/components/common/PageHeader'
import Panel from '@/components/common/Panel'
import Feedback from '@/components/feedback/Feedback'
import Pagination from '@/components/tables/Pagination'
import { Button } from '@/components/ui/button'
import { timestamp, label } from '@/features/tickets/workflow'
import useRecords from '@/utils/useRecords'
import { useDispatch, useSelector } from 'react-redux'
import { fetchNotifications, markNotificationsRead } from '@/store/slices/notificationSlice'
function Read({ id, close, all = false }) {
  const dispatch = useDispatch()
  const isLoading = useSelector((state) => state.notification.mark.loading)
  const [isError, setError] = useState(false)
  async function submit() {
    setError(false)
    const result = await dispatch(markNotificationsRead(all ? { all: true } : { id }))
    if (result.error) setError(true)
    if (!result.error) {
      toast.success('Marked as read')
      close?.()
    }
  }
  return (
    <div>
      {isError && (
        <p role="alert" className="text-sm text-destructive">
          Could not update notifications.
        </p>
      )}
      <Button
        variant={id ? 'outline' : 'default'}
        size="sm"
        disabled={isLoading}
        onClick={submit}
      >
        {id ? 'Mark as read' : 'Confirm mark all as read'}
      </Button>
    </div>
  )
}
export default function Notifications() {
  const [page, setPage] = useState(0)
  const count = useSelector((state) => state.notification.unread.data)
  const {
    currentData: rows,
    error,
    refetch,
  } = useRecords('notification', 'inbox', fetchNotifications, page)
  return (
    <>
      <PageHeader
        title="Notifications"
        description={
          typeof count === 'number' ? count.toLocaleString('en-IN') + ' unread' : undefined
        }
      >
        {count > 0 && (
          <Panel label="Mark all as read" title="Mark every notification as read?">
            {(close) => (
              <>
                <p>This includes unread items on other pages.</p>
                <Read all close={close} />
              </>
            )}
          </Panel>
        )}
      </PageHeader>
      {error ? (
        <Feedback title="Unable to load notifications" onRetry={refetch} />
      ) : !rows ? (
        <p role="status">Loading notifications…</p>
      ) : (
        <section className="rounded-lg border bg-card">
          {!rows.length && <p className="p-5">No notifications on this page.</p>}
          <ul className="divide-y">
            {rows.map((row) => (
              <li
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">
                    {!row.read_at && <strong className="mr-2 text-primary">Unread</strong>}
                    {label(row.action)} · {timestamp(row.created_at)}
                  </p>
                  <p className="mt-1 break-words">{row.message}</p>
                </div>
                {!row.read_at && row.id != null && <Read id={row.id} />}
              </li>
            ))}
          </ul>
          <Pagination page={page} hasNext={rows.length === 50} onChange={setPage} />
        </section>
      )}
    </>
  )
}
