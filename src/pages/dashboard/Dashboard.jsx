import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { workspaces } from '@/utils/navigation'
import {
  fetchDashboardStats,
  fetchDashboardOverview,
  fetchRecentTickets,
} from '@/store/slices/dashboardSlice'
import RecentTickets from '@/features/dashboard/RecentTickets'
import AdminDashboard from './AdminDashboard'
import EngineerDashboard from './EngineerDashboard'
import EmployeeDashboard from './EmployeeDashboard'

const Dashboard = () => {
  const dispatch = useDispatch()
  const role = useSelector((state) => state.user.user?.role)
  const email = useSelector((state) => state.user.user?.email)

  useEffect(() => {
    if (!role) return
    const refresh = () => {
      dispatch(fetchDashboardStats())
      dispatch(fetchRecentTickets())
      if (role === 'ADMIN') dispatch(fetchDashboardOverview())
    }
    refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener('online', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      window.removeEventListener('online', refresh)
    }
  }, [dispatch, role])

  if (!role) return null
  return (
    <>
      <PageHeader title={workspaces[role]} description={email}>
        <div className="flex flex-wrap gap-2">
          {role === 'ADMIN' && (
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
        {role === 'ADMIN' && <AdminDashboard />}
        {role === 'ENGINEER' && <EngineerDashboard />}
        {role === 'EMPLOYEE' && <EmployeeDashboard />}
        <RecentTickets role={role} />
      </div>
    </>
  )
}
export default Dashboard
