import { useLocation, useOutletContext } from 'react-router-dom'
import DashboardLayout from '@/layouts/DashboardLayout'
import { navigation } from '@/utils/navigation'

const Workspace = () => {
  const user = useOutletContext()
  const items = navigation(user.role)
  const { pathname } = useLocation()
  const path = pathname.toLowerCase().replace(/\/+$/, '')
  const label = items.find((item) => item.to === path)?.label
  const crumbs = path.startsWith('/tickets/')
    ? [{ label: 'Tickets', to: '/tickets' }, { label: label ?? 'Ticket details' }]
    : [{ label }]
  return (
    <DashboardLayout
      key={user.id + '-' + user.role}
      user={user}
      items={items}
      crumbs={crumbs}
    />
  )
}

export default Workspace
