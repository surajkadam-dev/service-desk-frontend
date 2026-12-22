import {
  Ticket,
  CirclePlus,
  LayoutDashboard,
  UserRound,
  MonitorSmartphone,
  Users,
  HardHat,
  Building2,
  Tags,
  Timer,
  Boxes,
  Bell,
  ScrollText,
  ChartColumn,
  FileDown,
} from 'lucide-react'
export const workspaces = {
  ADMIN: 'Administration',
  ENGINEER: 'Engineer workspace',
  EMPLOYEE: 'Employee workspace',
}
const adminItems = [
  { section: 'Management', label: 'Users', to: '/users', icon: Users },
  { label: 'Engineers', to: '/engineers', icon: HardHat },
  { label: 'Departments', to: '/departments', icon: Building2 },
  { label: 'Skills and categories', to: '/catalogue', icon: Tags },
  { label: 'Service levels', to: '/sla', icon: Timer },
  { section: 'Insights', label: 'Analytics', to: '/analytics', icon: ChartColumn },
  { label: 'Reports', to: '/reports', icon: FileDown },
  { label: 'Audit log', to: '/audit', icon: ScrollText },
]
export function navigation(role) {
  return [
    { label: workspaces[role], to: '/dashboard', icon: LayoutDashboard },
    {
      section: 'Service desk',
      label: role === 'EMPLOYEE' ? 'My tickets' : 'Tickets',
      to: '/tickets',
      icon: Ticket,
    },
    { label: 'Raise ticket', to: '/tickets/new', icon: CirclePlus },
    {
      label: role === 'EMPLOYEE' ? 'My assets' : 'Asset inventory',
      to: '/assets',
      icon: Boxes,
    },
    ...(role === 'ADMIN' ? adminItems : []),
    { section: 'Account', label: 'Notifications', to: '/notifications', icon: Bell },
    { label: 'My profile', to: '/profile', icon: UserRound, account: true },
    { label: 'Active sessions', to: '/sessions', icon: MonitorSmartphone, account: true },
  ]
}
