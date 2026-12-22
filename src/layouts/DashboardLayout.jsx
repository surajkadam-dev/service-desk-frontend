import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'

const DashboardLayout = ({ items, user, crumbs = [] }) => {
  const [compact, setCompact] = useState(false)

  return (
    <div className="flex min-h-dvh">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-card focus:p-3"
      >
        Skip to content
      </a>
      <aside
        id="desktop-navigation"
        className="sticky top-0 hidden h-dvh shrink-0 lg:block"
        style={{ width: compact ? 'var(--sidebar-compact)' : 'var(--sidebar-width)' }}
      >
        <Sidebar items={items} compact={compact} />
      </aside>
      <div className="min-w-0 flex-1">
        <Navbar
          user={user}
          items={items}
          crumbs={crumbs}
          compact={compact}
          onToggle={() => setCompact((value) => !value)}
        />
        <main id="content" tabIndex={-1} className="scroll-mt-20 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
