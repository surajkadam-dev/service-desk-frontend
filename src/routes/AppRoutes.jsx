import { Routes, Route, parsePath, Navigate, useLocation } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { restoreSession } from '@/store/slices/userSlice'
import Feedback from '@/components/feedback/Feedback'
import AuthLayout from '@/layouts/AuthLayout'

import ProtectedRoute from './ProtectedRoute'
import RoleRoute from './RoleRoute'

import { workspaces, navigation } from '@/utils/navigation'
import NotFound from '@/pages/errors/NotFound'

import { Suspense, lazy } from 'react'
const Login = lazy(() => import('@/pages/auth/Login'))
const Register = lazy(() => import('@/pages/auth/Register'))
const Profile = lazy(() => import('@/pages/profile/Profile'))
const Sessions = lazy(() => import('@/pages/profile/Sessions'))
const Dashboard = lazy(() => import('@/pages/dashboard/Dashboard'))
const Workspace = lazy(() => import('./Workspace'))
const Tickets = lazy(() => import('@/pages/tickets/Tickets'))
const TicketDetails = lazy(() => import('@/pages/tickets/TicketDetails'))
const CreateTicket = lazy(() => import('@/pages/tickets/CreateTicket'))
const Employees = lazy(() => import('@/pages/employees/Employees'))
const Engineers = lazy(() => import('@/pages/engineers/Engineers'))
const Departments = lazy(() => import('@/pages/departments/Departments'))
const Categories = lazy(() => import('@/pages/categories/Categories'))
const Assets = lazy(() => import('@/pages/assets/Assets'))
const Notifications = lazy(() => import('@/pages/notifications/Notifications'))
const Analytics = lazy(() => import('@/pages/analytics/Analytics'))
const Reports = lazy(() => import('@/pages/reports/Reports'))
const AuditLogs = lazy(() => import('@/pages/operations/AuditLogs'))
const SlaPolicies = lazy(() => import('@/pages/operations/SlaPolicies'))
const roles = Object.keys(workspaces)
const workspacePaths = new Set(
  roles.flatMap((role) => navigation(role).map((item) => item.to)),
)

// Validate only the internal path. RoleRoute checks the newly verified profile.
function returnDestination(from) {
  if (typeof from !== 'string') return '/dashboard'
  const { pathname, search, hash } = parsePath(from)
  const path = pathname?.replace(/\/+$/, '').toLowerCase()
  if (!workspacePaths.has(path) && !/^\/tickets\/[1-9]\d*$/.test(path)) return '/dashboard'
  return { pathname: path, search, hash }
}

const AppRoutes = () => {
  const status = useSelector((state) => state.user.status)
  const { state } = useLocation()
  const dispatch = useDispatch()
  if (status === 'offline')
    return (
      <Feedback
        title="Unable to restore your session"
        onRetry={() => dispatch(restoreSession())}
      />
    )
  if (status === 'restoring')
    return (
      <p className="p-6" role="status">
        Restoring session…
      </p>
    )
  const redirect =
    status === 'authenticated' ? (
      <Navigate replace to={returnDestination(state?.from)} />
    ) : null
  return (
    <Suspense
      fallback={
        <p role="status" className="p-6">
          Loading page…
        </p>
      }
    >
      <Routes>
        <Route path="/" element={<Navigate replace to="/dashboard" />} />
        <Route element={<AuthLayout />}>
          <Route path="/login" element={redirect ?? <Login />} />
          <Route path="/register" element={redirect ?? <Register />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute allow={['ADMIN']} />}>
            <Route element={<Workspace />}>
              <Route path="/users" element={<Employees />} />
              <Route path="/engineers" element={<Engineers />} />
              <Route path="/departments" element={<Departments />} />
              <Route path="/catalogue" element={<Categories />} />
              <Route path="/sla" element={<SlaPolicies />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/audit" element={<AuditLogs />} />
            </Route>
          </Route>
          <Route element={<RoleRoute allow={roles} />}>
            <Route element={<Workspace />}>
              <Route path="/assets" element={<Assets />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/tickets" element={<Tickets />} />
              <Route path="/tickets/new" element={<CreateTicket />} />
              <Route path="/tickets/:id" element={<TicketDetails />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/sessions" element={<Sessions />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}

export default AppRoutes
