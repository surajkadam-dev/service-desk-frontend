import { useState } from 'react'
import { Outlet, Link } from 'react-router-dom'
import { Menu, PanelLeft, ChevronRight } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import Sidebar from '@/components/common/Sidebar'

export default function DashboardLayout({ items, crumbs = [], headerActions }) {
  const [compact, setCompact] = useState(false)
  const [open, setOpen] = useState(false)
  return (
    <div className="flex min-h-dvh">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3"
      >
        Skip to content
      </a>
      <aside
        className={
          compact ? 'hidden w-[68px] shrink-0 lg:block' : 'hidden w-[232px] shrink-0 lg:block'
        }
      >
        <Sidebar items={items} compact={compact} />
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex min-h-[60px] flex-wrap items-center gap-3 border-b bg-card px-4">
          <Button
            className="hidden lg:inline-flex"
            variant="ghost"
            size="icon"
            aria-label={compact ? 'Expand navigation' : 'Collapse navigation'}
            aria-expanded={!compact}
            onClick={() => setCompact(!compact)}
          >
            <PanelLeft />
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                className="lg:hidden"
                variant="ghost"
                size="icon"
                aria-label="Open navigation"
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              aria-describedby={undefined}
              className="w-[260px] overflow-y-auto gap-0 bg-rail p-0 text-white"
            >
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <Sidebar items={items} onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
          >
            {crumbs.map(({ to, label }) =>
              to ? (
                <Link key={to} className="flex items-center gap-2 hover:underline" to={to}>
                  {label}
                  <ChevronRight size={14} />
                </Link>
              ) : (
                <span key={label} aria-current="page">
                  {label}
                </span>
              ),
            )}
          </nav>
          <div className="ml-auto flex items-center gap-2">{headerActions}</div>
        </header>
        <main id="content" tabIndex={-1} className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
