import { Routes, Route, Link, Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import AuthLayout from '@/layouts/AuthLayout'

import ProtectedRoute from './ProtectedRoute'
import RoleRoute from './RoleRoute'

import { workspaces } from './navigation'

import { Suspense, lazy } from 'react'
const AccessPage = lazy(() => import('@/features/auth/AccessPage'))
const ProfilePage = lazy(() => import('@/features/auth/ProfilePage'))
const SessionsPage = lazy(() => import('@/features/auth/SessionsPage'))
const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'))
const Workspace = lazy(() => import('./Workspace'))
const TicketsPage = lazy(() => import('@/features/tickets/pages/TicketsPage'))
const TicketPage = lazy(() => import('@/features/tickets/pages/TicketPage'))
const NewTicketPage = lazy(() => import('@/features/tickets/pages/NewTicketPage'))
const PeoplePage = lazy(() => import('@/features/organisation/PeoplePage'))
const DepartmentsPage = lazy(() => import('@/features/organisation/DepartmentsPage'))
const CataloguePage = lazy(() => import('@/features/organisation/CataloguePage'))
const AssetsPage = lazy(() => import('@/features/assets/AssetsPage'))
const NotificationsPage = lazy(() => import('@/features/operations/NotificationsPage'))
const AnalyticsPage = lazy(() => import('@/features/analytics/AnalyticsPage'))
const ReportsPage = lazy(() => import('@/features/reports/ReportsPage'))
const AuditPage = lazy(() => import('@/features/operations/AuditPage'))
const SlaPage = lazy(() => import('@/features/operations/SlaPage'))
export default function AppRoutes() {
  const status = useSelector((state) => state.session)
  const { state } = useLocation()
  if (status === 'restoring')
    return (
      <p className="p-6" role="status">
        Restoring session…
      </p>
    )
  const target =
    /^\/tickets(?:\/(?:new|[1-9]\d*))?$/.test(state?.from) ||
    [
      '/sessions',
      '/profile',
      '/assets',
      '/notifications',
      '/users',
      '/engineers',
      '/departments',
      '/catalogue',
      '/sla',
      '/audit',
      '/analytics',
      '/reports',
    ].includes(state?.from)
      ? state.from
      : '/dashboard'
  const redirect = status === 'authenticated' ? <Navigate replace to={target} /> : null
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
          <Route path="/login" element={redirect ?? <AccessPage />} />
          <Route path="/register" element={redirect ?? <AccessPage create />} />
          <Route
            path="*"
            element={
              <>
                <h1 className="mb-4 text-xl font-semibold">Page not found</h1>
                <Link className="underline" to="/">
                  Return to workspace
                </Link>
              </>
            }
          />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute allow={['ADMIN']} />}>
            <Route element={<Workspace />}>
              <Route path="/users" element={<PeoplePage key="users" />} />
              <Route path="/engineers" element={<PeoplePage key="engineers" />} />
              <Route path="/departments" element={<DepartmentsPage />} />
              <Route path="/catalogue" element={<CataloguePage />} />
              <Route path="/sla" element={<SlaPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/audit" element={<AuditPage />} />
            </Route>
          </Route>
          <Route element={<RoleRoute allow={Object.keys(workspaces)} />}>
            <Route element={<Workspace />}>
              <Route path="/assets" element={<AssetsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/tickets" element={<TicketsPage />} />
              <Route path="/tickets/new" element={<NewTicketPage />} />
              <Route path="/tickets/:id" element={<TicketPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/sessions" element={<SessionsPage />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}
