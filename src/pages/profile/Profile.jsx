import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Modal from '@/components/common/Modal'
import { Button } from '@/components/ui/button'
import PageHeader from '@/components/common/PageHeader'
import CredentialsForm from '@/features/auth/CredentialsForm'
export default function Profile() {
  const user = useSelector((state) => state.user.user)
  if (!user) return null
  return (
    <>
      <PageHeader title="My profile" />
      <section className="max-w-2xl rounded-lg border bg-card p-6">
        <dl className="space-y-4">
          {Object.entries({
            'Full name': user.name,
            'Email address': user.email,
            Role: user.role,
          }).map(([key, value]) => (
            <div key={key}>
              <dt className="text-sm text-muted-foreground">{key}</dt>
              <dd className="break-all font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap gap-3 border-t pt-6">
          <Modal
            title="Change password"
            description="Changing your password signs you out on every device."
            trigger={<Button>Change password</Button>}
          >
            <CredentialsForm mode="password" />
          </Modal>
          <Button asChild variant="outline">
            <Link to="/sessions">Active sessions</Link>
          </Button>
        </div>
      </section>
    </>
  )
}
