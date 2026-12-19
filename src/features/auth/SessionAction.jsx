import { Button } from '@/components/ui/button'
import Modal from '@/components/common/Modal'
import { useLogoutMutation, useRevokeMutation } from './authApi'
export default function SessionAction({ id, all = false }) {
  const [logout, logoutState] = useLogoutMutation()
  const [revoke, revokeState] = useRevokeMutation()
  const { isLoading, isError } = id ? revokeState : logoutState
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
      <Button
        variant="destructive"
        className="w-full"
        disabled={isLoading}
        onClick={() => (id ? revoke(id) : logout(all))}
      >
        {isLoading ? 'Please wait…' : label}
      </Button>
    </Modal>
  )
}
