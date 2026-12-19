import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import Field from '@/components/forms/Field'
import { employeeIdentity } from '@/features/auth/schemas'
import { errorMessage } from '@/features/auth/errors'
import { employeeRegistrationApi } from './employeeRegistrationApi'
import RegistrationCode from './RegistrationCode'

const actions = {
  authorise: {
    title: 'Authorise employee',
    endpoint: 'authoriseEmployee',
    description: 'Use the employee ID and official email assigned by your organisation.',
  },
  regenerate: {
    title: 'Generate new code?',
    confirm: 'Replace code',
    endpoint: 'regenerateCode',
    description: 'The previous registration code will stop working immediately.',
  },
  revoke: {
    title: 'Revoke authorisation?',
    confirm: 'Confirm revocation',
    endpoint: 'revokeRegistration',
    description:
      'This permanently revokes this authorisation. The employee cannot register with this code.',
  },
}

export default function RegistrationDialog({ action, row, onClose }) {
  const dispatch = useDispatch()
  const [issued, setIssued] = useState(null)
  const { title, endpoint, description, confirm } = actions[action]
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: row ? undefined : zodResolver(employeeIdentity),
  })
  async function submit(values) {
    try {
      // Untracked mutations return the result to this mounted sheet without caching the code in Redux.
      const request = employeeRegistrationApi.endpoints[endpoint].initiate(
        row ? row.id : values,
        { track: false },
      )
      const response = await dispatch(request).unwrap()
      if (action === 'revoke') {
        toast.success('Registration authorisation revoked.')
        onClose()
      } else setIssued(response)
    } catch (error) {
      const conflict = row
        ? 'This authorisation has changed. Close this panel and check its current status.'
        : 'This employee ID or email is already registered or authorised.'
      setError('root', { message: error.status === 409 ? conflict : errorMessage(error) })
      for (const [key, value] of Object.entries(error.data?.fieldErrors ?? {})) {
        if (!row && ['employeeId', 'email'].includes(key))
          setError(key, { message: String(value) })
      }
    }
  }
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose()
      }}
    >
      <SheetContent
        showCloseButton={!isSubmitting}
        className="w-full overflow-y-auto bg-card p-6 sm:max-w-lg"
      >
        <SheetTitle className="pr-8">
          {issued ? 'Registration code generated' : title}
        </SheetTitle>
        <SheetDescription>{issued ? 'No email has been sent.' : description}</SheetDescription>
        {issued ? (
          <RegistrationCode issued={issued} onClose={onClose} />
        ) : (
          <form className="space-y-5" noValidate onSubmit={handleSubmit(submit)}>
            {row ? (
              <div className="rounded-md bg-muted p-4 text-sm">
                <strong>{row.employeeId}</strong>
                <p className="break-all">{row.email}</p>
              </div>
            ) : (
              <>
                <Field
                  label="Employee ID"
                  autoComplete="off"
                  spellCheck={false}
                  {...register('employeeId')}
                  error={errors.employeeId}
                />
                <Field
                  type="email"
                  label="Official email address"
                  autoComplete="off"
                  {...register('email')}
                  error={errors.email}
                />
              </>
            )}
            {errors.root && (
              <p role="alert" className="text-sm text-destructive">
                {errors.root.message}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={action === 'revoke' ? 'destructive' : 'default'}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving…' : (confirm ?? title)}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={onClose}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </SheetContent>
    </Sheet>
  )
}
