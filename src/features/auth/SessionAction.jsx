import { Button } from '@/components/ui/button'
import Modal from '@/components/common/Modal'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { logoutUser } from '@/store/slices/userSlice'
import { revokeSession, fetchSessions } from '@/store/slices/sessionSlice'
import { currentScope } from '@/utils/sessionManager'
export default function SessionAction({ id, all = false }) {
  const dispatch = useDispatch()
  const [isLoading, setLoading] = useState(false)
  const [isError, setError] = useState(false)
  async function confirm() {
    const owner = currentScope()
    setLoading(true)
    setError(false)
    try {
      if (id) {
        await dispatch(revokeSession(id)).unwrap()
        if (!owner.aborted) dispatch(fetchSessions())
      } else await dispatch(logoutUser(all))
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }
  const label = id ? 'Revoke session' : all ? 'Sign out everywhere' : 'Sign out'
  return (
    <Modal
      title={label + '?'}
      description={
        id
          ? 'This session will lose access immediately.'
          : all
            ? 'You will need to sign in again on all devices.'
            : 'You will leave this workspace on this browser.'
      }
      trigger={
        <Button variant="outline" disabled={isLoading}>
          {label}
        </Button>
      }
    >
      {isError && (
        <p role="alert" className="mb-3 text-destructive">
          Unable to confirm sign-out. Please try again.
        </p>
      )}
      <Button variant="destructive" className="w-full" disabled={isLoading} onClick={confirm}>
        {isLoading ? 'Please wait…' : label}
      </Button>
    </Modal>
  )
}
