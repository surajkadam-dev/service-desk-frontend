import { useDispatch } from 'react-redux'
import { useLocation, Link, useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Check } from 'lucide-react'
import Field from '@/components/forms/Field'
import { Button } from '@/components/ui/button'
import { register as registrationSchema } from '@/features/auth/schemas'
import { errorMessage } from '@/features/auth/errors'
import { registerUser } from '@/store/slices/userSlice'

const STRENGTH_LABELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']
const STRENGTH_COLORS = [
  'bg-muted',
  'bg-destructive',
  'bg-destructive/70',
  'bg-primary/70',
  'bg-primary',
]

function passwordStrength(value = '') {
  if (!value) return 0
  let score = 0
  if (value.length >= 8) score++
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++
  if (/\d/.test(value)) score++
  if (/[^A-Za-z0-9]/.test(value) || value.length >= 12) score++
  return score
}

const Register = () => {
  const { state } = useLocation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registrationSchema) })
  const [password, confirmation] = useWatch({ control, name: ['password', 'confirmPassword'] })
  const strength = passwordStrength(password)

  const submit = async ({ name, employeeId, email, registrationCode, password }) => {
    try {
      await dispatch(registerUser({ name, employeeId, email, registrationCode, password }))
      reset()
      toast.success('Account created. Sign in to continue.')
      navigate('/login', { replace: true, state: { from: state?.from } })
    } catch (error) {
      // Keep employee eligibility and code validity private.
      const invalid = [400, 401, 403, 404, 409, 410].includes(error.status)
      setError('root', {
        message: invalid
          ? 'Invalid or expired employee registration details. Please contact your administrator.'
          : errorMessage(error),
      })
    }
  }

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Create your employee account</h1>
      <p className="mt-2 mb-6 text-sm text-muted-foreground">
        Use your official email address and the registration code supplied by your
        administrator.
      </p>
      <form
        noValidate
        onSubmit={handleSubmit(submit)}
        aria-busy={isSubmitting}
        className="space-y-5"
      >
        <fieldset disabled={isSubmitting} className="grid min-w-0 gap-4 sm:grid-cols-2">
          <legend className="sr-only">Employee details</legend>
          <Field
            label="Full name"
            autoComplete="name"
            {...register('name')}
            error={errors.name}
          />
          <Field
            label="Employee ID"
            autoComplete="off"
            spellCheck={false}
            {...register('employeeId')}
            error={errors.employeeId}
          />
          <Field
            label="Official email address"
            type="email"
            autoComplete="username"
            {...register('email')}
            error={errors.email}
          />
          <Field
            label="Registration code"
            type="password"
            autoComplete="one-time-code"
            {...register('registrationCode')}
            error={errors.registrationCode}
          />
        </fieldset>

        <div className="space-y-3 border-t pt-5">
          <fieldset disabled={isSubmitting} className="grid min-w-0 gap-4 sm:grid-cols-2">
            <legend className="sr-only">Choose a password</legend>
            <Field
              label="Password"
              type="password"
              autoComplete="new-password"
              {...register('password')}
              error={errors.password}
            />
            <Field
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              {...register('confirmPassword')}
              error={errors.confirmPassword}
            />
          </fieldset>
          <p className="text-sm text-muted-foreground">
            Use at least 8 characters and at most 72 UTF-8 bytes.
          </p>
          {password && (
            <div className="flex flex-wrap items-center gap-3 text-sm" aria-live="polite">
              <div className="flex w-24 gap-1" aria-hidden="true">
                {[1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    className={
                      'h-1.5 flex-1 rounded-sm ' +
                      (level <= strength ? STRENGTH_COLORS[strength] : 'bg-muted')
                    }
                  />
                ))}
              </div>
              <span>Password strength · {STRENGTH_LABELS[strength]}</span>
              {confirmation &&
                !errors.confirmPassword &&
                (password === confirmation ? (
                  <span className="flex items-center gap-1">
                    <Check size={16} />
                    Passwords match
                  </span>
                ) : (
                  <span>Passwords do not match yet</span>
                ))}
            </div>
          )}
        </div>
        {errors.root && (
          <p role="alert" className="text-sm text-destructive">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-6 border-t pt-5 text-center text-sm">
        Already registered?{' '}
        <Link
          state={{ from: state?.from }}
          to="/login"
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </>
  )
}

export default Register
