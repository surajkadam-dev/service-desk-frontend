import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import Field from '@/components/forms/Field'
import { Button } from '@/components/ui/button'
import { login, changePassword } from './schemas'
import { useDispatch } from 'react-redux'
import { loginUser, changeUserPassword } from '@/store/slices/userSlice'
import { errorMessage } from './errors'

const modes = {
  login: { schema: login, label: 'Sign in' },
  password: { schema: changePassword, label: 'Change password' },
}
export default function CredentialsForm({ mode }) {
  const changing = mode === 'password'
  const dispatch = useDispatch()
  const {
    register: bind,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(modes[mode].schema) })
  async function submit(values) {
    const action = changing ? changeUserPassword : loginUser
    try {
      await dispatch(action(values))
      if (changing) toast.success('Password changed. Sign in again on all devices.')
    } catch (error) {
      const message =
        changing && error.status === 401
          ? 'Check your current password and try again.'
          : errorMessage(error)
      setError('root', { message })
      for (const [field, message] of Object.entries(error.data?.fieldErrors ?? {})) {
        if (Object.hasOwn(values, field)) setError(field, { message: String(message) })
      }
    }
  }
  return (
    <form noValidate className="space-y-4" onSubmit={handleSubmit(submit)}>
      {changing ? (
        <Field
          label="Current password"
          type="password"
          autoComplete="current-password"
          {...bind('current')}
          error={errors.current}
        />
      ) : (
        <Field
          label="Email address"
          type="email"
          autoComplete="username"
          {...bind('email')}
          error={errors.email}
        />
      )}
      <Field
        label={changing ? 'New password' : 'Password'}
        type="password"
        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        {...bind(changing ? 'next' : 'password')}
        error={changing ? errors.next : errors.password}
      />
      {mode !== 'login' && (
        <p className="text-sm text-muted-foreground">
          Use at least 8 characters and at most 72 UTF-8 bytes.
        </p>
      )}
      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      <Button className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Please wait…' : modes[mode].label}
      </Button>
    </form>
  )
}
