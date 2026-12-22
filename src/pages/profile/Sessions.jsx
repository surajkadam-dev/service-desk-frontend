import { useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchSessions } from '@/store/slices/sessionSlice'
import { sessionId } from '@/utils/tokenManager'
import SessionAction from '@/features/auth/SessionAction'
import PageHeader from '@/components/common/PageHeader'
import Feedback from '@/components/feedback/Feedback'
function time(value) {
  if (!value) return 'Unavailable'
  if (!/(Z|[+-]\d\d:\d\d)$/.test(value)) return value
  return (
    new Date(value).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    }) + ' IST'
  )
}
export default function Sessions() {
  const dispatch = useDispatch()
  const {
    items: data,
    loading: isLoading,
    error: isError,
  } = useSelector((state) => state.sessions)
  const refetch = useCallback(() => dispatch(fetchSessions()), [dispatch])
  useEffect(() => {
    refetch()
    window.addEventListener('focus', refetch)
    window.addEventListener('online', refetch)
    return () => {
      window.removeEventListener('focus', refetch)
      window.removeEventListener('online', refetch)
    }
  }, [refetch])
  return (
    <>
      <PageHeader title="Active sessions" description="Review access to your account.">
        <SessionAction all />
      </PageHeader>
      {isLoading ? (
        <p role="status">Loading sessions…</p>
      ) : isError ? (
        <Feedback title="Unable to load sessions" onRetry={refetch} />
      ) : data.length === 0 ? (
        <Feedback title="No active sessions" />
      ) : (
        <ul className="divide-y rounded-lg border bg-card">
          {data.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <h2 className="font-semibold">
                  {row.id === sessionId() ? 'Current session' : 'Session'} ·{' '}
                  {time(row.created_at)}
                </h2>
                <p className="text-sm text-muted-foreground">Expires {time(row.expires_at)}</p>
              </div>
              {row.id === sessionId() ? <SessionAction /> : <SessionAction id={row.id} />}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
