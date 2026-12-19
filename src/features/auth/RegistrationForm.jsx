import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Check, ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'
import Field from '@/components/forms/Field'
import { Button } from '@/components/ui/button'
import { register as registrationSchema } from './schemas'
import { useRegisterMutation } from './authApi'
import { errorMessage } from './errors'

const STEPS = [
  {
    title: 'About you',
    hint: 'Tell us who you are',
    fields: ['name', 'employeeId', 'email'],
  },
  {
    title: 'Verification',
    hint: 'Confirm you are an employee',
    fields: ['registrationCode'],
  },
  {
    title: 'Security',
    hint: 'Protect your account',
    fields: ['password', 'confirmPassword'],
  },
]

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

function stepForField(key) {
  const index = STEPS.findIndex((s) => s.fields.includes(key))
  return index === -1 ? null : index
}

export default function RegistrationForm() {
  const navigate = useNavigate()
  const [signUp, { reset: clearMutation }] = useRegisterMutation()
  const [step, setStep] = useState(0)
  const [showPasswords, setShowPasswords] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    reset,
    trigger,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      name: '',
      employeeId: '',
      email: '',
      registrationCode: '',
      password: '',
      confirmPassword: '',
    },
  })

  const lastStep = STEPS.length - 1
  const password = watch('password')
  const confirmPassword = watch('confirmPassword')
  const strength = passwordStrength(password)
  const passwordsMatch = Boolean(confirmPassword) && confirmPassword === password

  function stepHasError(index) {
    return STEPS[index].fields.some((f) => errors[f])
  }

  async function next() {
    const valid = await trigger(STEPS[step].fields)
    if (valid) setStep((s) => Math.min(s + 1, lastStep))
  }

  function back() {
    setStep((s) => Math.max(s - 1, 0))
  }

  async function goTo(index) {
    // Going back is always allowed; going forward requires the steps in between to be valid.
    if (index <= step) return setStep(index)
    const valid = await trigger(STEPS.slice(0, index).flatMap((s) => s.fields))
    if (valid) setStep(index)
  }

  async function submit({ name, employeeId, email, registrationCode, password }) {
    try {
      await signUp({ name, employeeId, email, registrationCode, password }).unwrap()
      reset()
      toast.success('Account created. Sign in to continue.')
      navigate('/login', { replace: true })
    } catch (error) {
      const generic =
        'Invalid or expired employee registration details. Please contact your administrator.'
      setError('root', {
        message: [400, 409].includes(error.status) ? generic : errorMessage(error),
      })
      let firstBadStep = null
      for (const [key, value] of Object.entries(error.data?.fieldErrors ?? {})) {
        if (['employeeId', 'name', 'email', 'password', 'registrationCode'].includes(key)) {
          setError(key, { message: String(value) })
          const target = stepForField(key)
          if (target !== null && (firstBadStep === null || target < firstBadStep))
            firstBadStep = target
        }
      }
      // Jump back to the first step that has a server-side field error.
      if (firstBadStep !== null) setStep(firstBadStep)
    } finally {
      clearMutation()
    }
  }

  function onFormSubmit(event) {
    if (step < lastStep) {
      event.preventDefault()
      return next()
    }
    return handleSubmit(submit)(event)
  }

  const passwordType = showPasswords ? 'text' : 'password'

  return (
    <form noValidate className="space-y-6" onSubmit={onFormSubmit}>
      {/* Stepper */}
      <nav aria-label="Registration progress">
        <ol className="flex items-center gap-2">
          {STEPS.map((s, index) => {
            const done = index < step && !stepHasError(index)
            const active = index === step
            const failed = stepHasError(index)
            return (
              <li key={s.title} className="flex flex-1 items-center gap-2">
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  aria-current={active ? 'step' : undefined}
                  className="group flex flex-1 flex-col gap-2 text-left focus-visible:outline-none"
                >
                  <span
                    className={[
                      'h-1.5 w-full rounded-full transition-colors duration-300',
                      failed
                        ? 'bg-destructive'
                        : done || active
                          ? 'bg-primary'
                          : 'bg-muted group-hover:bg-muted-foreground/30',
                    ].join(' ')}
                  />
                  <span className="flex items-center gap-2">
                    <span
                      className={[
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium transition-colors',
                        done
                          ? 'border-primary bg-primary text-primary-foreground'
                          : active
                            ? 'border-primary text-primary'
                            : failed
                              ? 'border-destructive text-destructive'
                              : 'border-border text-muted-foreground',
                      ].join(' ')}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
                    </span>
                    <span
                      className={[
                        'hidden text-sm font-medium sm:inline',
                        active ? 'text-foreground' : 'text-muted-foreground',
                      ].join(' ')}
                    >
                      {s.title}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
          Step {step + 1} of {STEPS.length} · {STEPS[step].hint}
        </p>
      </nav>

      {/* Step panels */}
      <div key={step} className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
        {step === 0 && (
          <>
            <Field label="Full name" autoComplete="name" {...register('name')} error={errors.name} />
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
          </>
        )}

        {step === 1 && (
          <>
            <Field
              label="Registration code"
              type={passwordType}
              autoComplete="off"
              spellCheck={false}
              {...register('registrationCode')}
              error={errors.registrationCode}
            />
            <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
              Contact your IT administrator if you have not received a registration code.
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <Field
              label="Password"
              type={passwordType}
              autoComplete="new-password"
              {...register('password')}
              error={errors.password}
            />

            {/* Live strength meter */}
            <div className="space-y-1.5" aria-live="polite">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    className={[
                      'h-1.5 flex-1 rounded-full transition-colors duration-300',
                      strength >= level ? STRENGTH_COLORS[strength] : 'bg-muted',
                    ].join(' ')}
                  />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                {password ? STRENGTH_LABELS[strength] : 'Password strength'} · Use at least 8
                characters and at most 72 UTF-8 bytes.
              </p>
            </div>

            <Field
              label="Confirm password"
              type={passwordType}
              autoComplete="new-password"
              {...register('confirmPassword')}
              error={errors.confirmPassword}
            />
            {confirmPassword && (
              <p
                className={[
                  'flex items-center gap-1.5 text-sm',
                  passwordsMatch ? 'text-primary' : 'text-muted-foreground',
                ].join(' ')}
              >
                {passwordsMatch ? (
                  <>
                    <Check className="h-4 w-4" /> Passwords match
                  </>
                ) : (
                  'Passwords do not match yet'
                )}
              </p>
            )}
          </>
        )}
      </div>

      {/* Show / hide secrets (applies to registration code + passwords) */}
      {step >= 1 && (
        <button
          type="button"
          onClick={() => setShowPasswords((v) => !v)}
          className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {showPasswords ? 'Hide' : 'Show'} {step === 1 ? 'code' : 'passwords'}
        </button>
      )}

      {errors.root && (
        <p
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          role="alert"
        >
          {errors.root.message}
        </p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3">
        {step > 0 && (
          <Button type="button" variant="outline" onClick={back} disabled={isSubmitting}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        )}
        {step < lastStep ? (
          <Button type="button" className="flex-1" onClick={next}>
            Continue
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button type="submit" className="flex-1" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </Button>
        )}
      </div>
    </form>
  )
}