import { Link } from 'react-router-dom'
import Brand from '@/components/common/Brand'
import SessionAction from '@/features/auth/SessionAction'
import { workspaces } from '@/utils/navigation'

const Unauthorized = ({ role }) => (
  <main className="grid min-h-dvh place-items-center px-4 py-8">
    <div className="w-full max-w-md space-y-6">
      <Brand />
      <section className="space-y-4 rounded-lg border bg-card p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Access denied</h1>
        <p className="text-sm text-muted-foreground">
          Your account does not have access to this page. Contact your administrator if you
          need access.
        </p>
        <div className="flex flex-wrap items-center justify-between gap-4">
          {Object.hasOwn(workspaces, role) && (
            <Link
              to="/dashboard"
              replace
              className="text-sm font-semibold text-primary hover:underline"
            >
              Return to dashboard
            </Link>
          )}
          <SessionAction />
        </div>
      </section>
    </div>
  </main>
)
export default Unauthorized
