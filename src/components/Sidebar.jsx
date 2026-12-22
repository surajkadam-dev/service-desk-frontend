import { NavLink, useMatch } from 'react-router-dom'
import Brand from './common/Brand'
import { cn } from '@/lib/utils'

const Sidebar = ({ items, compact = false, onNavigate }) => {
  const ticket = useMatch('/tickets/:id')
  const ticketDetails = ticket && /^\d+$/.test(ticket.params.id)
  return (
    <div className="flex h-full flex-col bg-rail text-white">
      <div className="flex h-16 shrink-0 items-center border-b border-white/10 px-4">
        <Brand compact={compact} />
      </div>
      <nav aria-label="Main" className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
        {items.map(({ to, label, icon: Icon, section }) => (
          <div key={to}>
            {section &&
              (compact ? (
                <div className="my-3 border-t border-white/20" />
              ) : (
                <h2 className="px-3 pt-5 pb-2 text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  {section}
                </h2>
              ))}
            <NavLink
              to={to}
              end={!(to === '/tickets' && ticketDetails)}
              onClick={onNavigate}
              title={compact ? label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 items-center gap-3 rounded-md px-3 text-sm focus-visible:outline-white',
                  compact && 'justify-center',
                  isActive ? 'bg-primary font-semibold' : 'text-slate-200 hover:bg-white/10',
                )
              }
            >
              <Icon className="size-[18px] shrink-0" aria-hidden="true" />
              <span className={compact ? 'sr-only' : ''}>{label}</span>
            </NavLink>
          </div>
        ))}
      </nav>
    </div>
  )
}

export default Sidebar
