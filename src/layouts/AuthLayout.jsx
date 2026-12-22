import { Outlet, useMatch } from 'react-router-dom'
import Brand from '@/components/common/Brand'

const AuthLayout = () => {
  const registering = useMatch('/register')
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 py-8 sm:px-6">
      <div className={registering ? 'w-full min-w-0 max-w-2xl' : 'w-full min-w-0 max-w-md'}>
        <Brand />
        <div className="mt-6 rounded-lg border bg-card p-5 shadow-sm sm:p-8">
          <Outlet />
        </div>
      </div>
    </main>
  )
}

export default AuthLayout
