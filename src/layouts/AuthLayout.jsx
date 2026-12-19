import { Outlet } from 'react-router-dom'
import Brand from '@/components/common/Brand'
export default function AuthLayout() {
  return (
    <main className="grid min-h-dvh place-items-center p-5">
      <div className="w-full max-w-md space-y-6">
        <Brand />
        <div className="rounded-lg border bg-card p-6 shadow-sm sm:p-8">
          <Outlet />
        </div>
      </div>
    </main>
  )
}
