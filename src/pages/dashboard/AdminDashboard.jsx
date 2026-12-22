import Feedback from '@/components/feedback/Feedback'
import { useDispatch, useSelector } from 'react-redux'
import { fetchDashboardStats, fetchDashboardOverview } from '@/store/slices/dashboardSlice'
import Metrics from '@/features/analytics/Metrics'
import ChartPanel from '@/features/analytics/ChartPanel'
const AdminDashboard = () => {
  const dispatch = useDispatch()
  const { stats, overview } = useSelector((state) => state.dashboard)
  const counts = stats.data
  return (
    <>
      <section className="space-y-3">
        <h2 className="font-semibold">Current ticket counts · all dates</h2>
        {stats.error ? (
          <Feedback
            title="Unable to load counts"
            onRetry={() => dispatch(fetchDashboardStats())}
          />
        ) : counts ? (
          <Metrics
            items={{
              Open: counts.open,
              Assigned: counts.assigned,
              'In progress': counts.inProgress,
              Resolved: counts.resolved,
            }}
          />
        ) : (
          <p role="status">Loading counts…</p>
        )}
      </section>
      <section className="space-y-3">
        <h2 className="font-semibold">Last 30 days · UTC</h2>
        {overview.error ? (
          <Feedback
            title="Unable to load trends"
            onRetry={() => dispatch(fetchDashboardOverview())}
          />
        ) : overview.data ? (
          <div className="grid gap-4 xl:grid-cols-2">
            <ChartPanel name="ticket-trends" rows={overview.data.trends} />
            <ChartPanel name="priority-distribution" rows={overview.data.priority} />
          </div>
        ) : (
          <p role="status">Loading trends…</p>
        )}
      </section>
    </>
  )
}

export default AdminDashboard
