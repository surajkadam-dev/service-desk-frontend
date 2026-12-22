import { lazy, useEffect, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Navigate, Outlet, useLocation, createPath } from 'react-router-dom'
import { fetchProfile } from '@/store/slices/userSlice'
import Feedback from '@/components/feedback/Feedback'
const SessionAction = lazy(() => import('@/features/auth/SessionAction'))

const ProtectedRoute = () => {
  const location = useLocation()
  const dispatch = useDispatch()
  const { user, status, error } = useSelector((state) => state.user)
  const active = status === 'authenticated'
  const verifyProfile = useCallback(() => dispatch(fetchProfile()), [dispatch])

  useEffect(() => {
    if (!active) return
    verifyProfile()
    window.addEventListener('focus', verifyProfile)
    window.addEventListener('online', verifyProfile)
    return () => {
      window.removeEventListener('focus', verifyProfile)
      window.removeEventListener('online', verifyProfile)
    }
  }, [active, verifyProfile])

  if (!active) return <Navigate to="/login" replace state={{ from: createPath(location) }} />
  if (error)
    return (
      <div className="mx-auto mt-12 max-w-lg space-y-4">
        <Feedback
          title="Unable to verify your account"
          message="Check your connection and try again."
          onRetry={verifyProfile}
        />
        <SessionAction />
      </div>
    )
  if (!user)
    return (
      <p className="p-6" role="status">
        Checking account…
      </p>
    )
  return <Outlet context={user} />
}
export default ProtectedRoute
