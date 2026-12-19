import { NavLink } from 'react-router-dom'
import Brand from './Brand'
import { cn } from '@/lib/utils'
export default function Sidebar({ items, compact = false, onNavigate }) {
  return (
    <div className="h-full overflow-y-auto bg-rail p-3 text-white">
      <div className="px-1 py-4">
        <Brand compact={compact} />
      </div>
      <nav aria-label="Main" className="mt-5 space-y-1">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            onClick={onNavigate}
            title={compact ? label : undefined}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md p-3 text-sm focus-visible:outline-white',
                isActive ? 'bg-primary font-semibold' : 'text-slate-200 hover:bg-white/10',
              )
            }
          >
            <Icon size={18} aria-hidden="true" />
            <span className={compact ? 'sr-only' : ''}>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
