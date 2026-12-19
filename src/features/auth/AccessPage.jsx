import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import RegistrationForm from './RegistrationForm'
import CredentialsForm from './CredentialsForm'
export default function AccessPage({ create = false }) {
  const expired = useSelector((state) => state.session === 'expired')
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">
        {create ? 'Create your employee account' : 'Sign in'}
      </h1>
      <p className="mb-6 mt-2 text-sm text-muted-foreground">
        {create
          ? 'Register using your employee ID and the registration code provided by your administrator.'
          : 'Access your IT support workspace.'}
      </p>
      {expired && !create && (
        <p className="mb-4 text-sm text-warning" role="alert">
          Your session ended. Please sign in again.
        </p>
      )}
      {create ? <RegistrationForm /> : <CredentialsForm mode="login" />}
      <p className="mt-6 border-t pt-5 text-center text-sm">
        {create ? 'Already registered? ' : 'New to ServiceDesk? '}
        <Link
          className="font-semibold text-primary hover:underline"
          to={create ? '/login' : '/register'}
        >
          {create ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
    </>
  )
}
