import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useMeQuery } from '@/features/auth/authApi'
import Feedback from '@/components/feedback/Feedback'
import SessionAction from '@/features/auth/SessionAction'
export default function ProtectedRoute() {
  const location = useLocation()
  const active = useSelector((state) => state.session === 'authenticated')
  const { data, isError, refetch } = useMeQuery(undefined, {
    skip: !active,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  })
  if (!active) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (isError)
    return (
      <div className="mx-auto mt-12 max-w-lg space-y-4">
        <Feedback
          title="Unable to verify your account"
          message="Check your connection and try again."
          onRetry={refetch}
        />
        <SessionAction />
      </div>
    )
  if (!data)
    return (
      <p className="p-6" role="status">
        Checking account…
      </p>
    )
  return <Outlet context={data} />
}
