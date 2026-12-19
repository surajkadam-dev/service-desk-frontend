import { Link, Outlet, useOutletContext } from 'react-router-dom'
import SessionAction from '@/features/auth/SessionAction'
export default function RoleRoute({ allow }) {
  const user = useOutletContext()
  if (!allow.includes(user.role))
    return (
      <main className="m-8 space-y-4">
        <h1 className="text-2xl font-semibold">Access denied</h1>
        <p>Your role does not have access to this page.</p>
        <div>
          <Link to="/dashboard" className="text-primary underline">
            Return to dashboard
          </Link>
        </div>
        <SessionAction />
      </main>
    )
  return <Outlet context={user} />
}
