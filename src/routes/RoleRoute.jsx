import { Outlet, useOutletContext } from 'react-router-dom'
import { lazy } from 'react'

const Unauthorized = lazy(() => import('@/pages/errors/Unauthorized'))

const RoleRoute = ({ allow }) => {
  const user = useOutletContext()
  if (!user || !allow.includes(user.role)) return <Unauthorized role={user?.role} />
  return <Outlet context={user} />
}
export default RoleRoute
