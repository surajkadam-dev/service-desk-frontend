import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import Feedback from '@/components/feedback/Feedback'
import Availability from '@/features/organisation/Availability'
import { useMeQuery } from '@/features/auth/authApi'
import { workspaces } from '@/routes/navigation'
import { useWorkSummaryQuery } from '@/features/analytics/analyticsApi'
import Metrics from '@/features/analytics/Metrics'
import AdminOverview from './AdminOverview'
import RecentTickets from './RecentTickets'

function PersonalSummary({ engineer }) {
  const { data, error, refetch } = useWorkSummaryQuery(undefined, {
    refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
  })
  if (error) return <Feedback title="Unable to load personal totals" onRetry={refetch} />
  if (!data) return <p role="status">Loading personal totals…</p>
  return (
    <Metrics
      items={{
        [engineer ? 'Assigned to me' : 'Raised by me']: data.total,
        'First response recorded': data.responded,
        Resolved: data.resolved,
      }}
    />
  )
}
export default function DashboardPage() {
  const { data: user } = useMeQuery()
  if (!user) return null
  const engineer = user.role === 'ENGINEER'
  return (
    <>
      <PageHeader title={workspaces[user.role]} description={user.email}>
        <div className="flex flex-wrap gap-2">
          {engineer && <Availability />}
          {user.role === 'ADMIN' && (
            <Button asChild variant="outline">
              <Link to="/analytics">Analytics</Link>
            </Button>
          )}
          <Button asChild>
            <Link to="/tickets/new">
              <Plus />
              Raise ticket
            </Link>
          </Button>
        </div>
      </PageHeader>
      <div className="space-y-6">
        {user.role === 'ADMIN' ? <AdminOverview /> : <PersonalSummary engineer={engineer} />}
        <RecentTickets role={user.role} />
      </div>
    </>
  )
}
