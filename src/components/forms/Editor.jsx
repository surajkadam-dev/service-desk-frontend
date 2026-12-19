import { FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

export default function Editor({
  defaults,
  schema,
  save,
  close,
  children,
  submit = 'Save changes',
  success = 'Changes saved',
  conflict = 'The record has changed or conflicts with existing data. Refresh and try again.',
  disabled = false,
}) {
  const form = useForm({ defaultValues: defaults, resolver: zodResolver(schema) })
  const {
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = form
  async function apply(values) {
    try {
      await save(values).unwrap()
      toast.success(success)
      close()
    } catch (error) {
      const message =
        {
          400: 'Check the values and related records.',
          403: 'You do not have permission to make this change.',
          404: 'This record is unavailable.',
          409: conflict,
        }[error.status] ?? 'Unable to confirm the change. Refresh before retrying.'
      setError('root', { message })
      for (const [key, value] of Object.entries(error.data?.fieldErrors ?? {}))
        if (Object.hasOwn(values, key)) setError(key, { message: String(value) })
    }
  }
  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={handleSubmit(apply)} className="space-y-4 text-sm">
        <fieldset className="min-w-0 space-y-4" disabled={isSubmitting}>
          {children}
        </fieldset>
        {errors.root && (
          <p role="alert" className="text-destructive">
            {errors.root.message}
          </p>
        )}
        <div className="flex flex-wrap gap-2 border-t pt-4">
          <Button disabled={disabled || isSubmitting}>
            {isSubmitting ? 'Saving…' : submit}
          </Button>
          <Button variant="outline" disabled={isSubmitting} type="button" onClick={close}>
            Cancel
          </Button>
        </div>
      </form>
    </FormProvider>
  )
}
