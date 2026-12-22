import { useLocation, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import CredentialsForm from '@/features/auth/CredentialsForm'

const Login = () => {
  const { state } = useLocation()
  const expired = useSelector((state) => state.user.status === 'expired')

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-2 mb-6 text-sm text-muted-foreground">
        Access your IT support workspace.
      </p>
      {expired && (
        <p role="alert" className="mb-4 text-sm text-warning">
          Your session ended. Please sign in again.
        </p>
      )}
      <CredentialsForm mode="login" />
      <p className="mt-6 border-t pt-5 text-center text-sm">
        New to ServiceDesk?{' '}
        <Link
          state={{ from: state?.from }}
          to="/register"
          className="font-semibold text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </>
  )
}

export default Login
