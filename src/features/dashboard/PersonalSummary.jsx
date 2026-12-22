import { useDispatch, useSelector } from 'react-redux'
import Feedback from '@/components/feedback/Feedback'
import Metrics from '@/features/analytics/Metrics'
import { fetchDashboardStats } from '@/store/slices/dashboardSlice'

const PersonalSummary = ({ label }) => {
  const dispatch = useDispatch()
  const { data, error } = useSelector((state) => state.dashboard.stats)
  if (error)
    return (
      <Feedback
        title="Unable to load personal totals"
        onRetry={() => dispatch(fetchDashboardStats())}
      />
    )
  if (!data) return <p role="status">Loading personal totals…</p>
  return (
    <Metrics
      columns={3}
      items={{
        [label]: data.total,
        'First response recorded': data.responded,
        Resolved: data.resolved,
      }}
    />
  )
}
export default PersonalSummary
