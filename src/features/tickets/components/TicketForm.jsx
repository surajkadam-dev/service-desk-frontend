import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import Field from '@/components/forms/Field'
import Feedback from '@/components/feedback/Feedback'
import { fetchTicketCategories, createTicket, updateTicket } from '@/store/slices/ticketSlice'
import useTicketRead from '@/features/tickets/useTicketRead'
import { useSelector, useDispatch } from 'react-redux'

import { ticketSchema } from '../schemas'
import { PRIORITIES, label, ticketError } from '../workflow'
import AssetPicker from './AssetPicker'

export default function TicketForm({ ticket, onSaved }) {
  const user = useSelector((state) => state.user.user)
  const dispatch = useDispatch()
  const {
    data: categories,
    error,
    refetch,
  } = useTicketRead('categories', fetchTicketCategories)
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      title: ticket?.title ?? '',
      description: ticket?.description ?? '',
      category: ticket?.category ?? 'OTHER',
      priority: ticket?.priority ?? 'MEDIUM',
      assetId: ticket?.assetId ?? null,
    },
  })
  async function save(body) {
    try {
      const saved = await dispatch(
        ticket ? updateTicket({ id: ticket.id, body }) : createTicket(body),
      ).unwrap()
      toast.success(saved.number + (ticket ? ' updated' : ' raised'))
      onSaved(saved)
    } catch (failure) {
      setError('root', { message: ticketError(failure) })
      for (const [key, message] of Object.entries(failure.data?.fieldErrors ?? {})) {
        if (Object.hasOwn(body, key)) setError(key, { message: String(message) })
      }
    }
  }
  if (error) return <Feedback title="Unable to load categories" onRetry={refetch} />
  if (!categories) return <p role="status">Loading categories…</p>
  return (
    <form className="space-y-5 text-sm" onSubmit={handleSubmit(save)} noValidate>
      <Field label="Subject" maxLength={150} {...register('title')} error={errors.title} />
      <label className="block font-medium">
        Description
        <textarea
          rows={6}
          maxLength={4000}
          className="desk-control mt-2 w-full font-normal"
          placeholder="Describe the issue, when it started and who is affected."
          {...register('description')}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="font-medium">
          Category
          <select className="desk-control mt-2 w-full" {...register('category')}>
            <option value="">Select category</option>
            {categories
              .filter((row) => row.active)
              .map((row) => (
                <option key={row.code} value={row.code}>
                  {label(row.code)}
                </option>
              ))}
          </select>
        </label>
        <label className="font-medium">
          Priority
          <select className="desk-control mt-2 w-full" {...register('priority')}>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {label(priority)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {ticket ? (
        <p>
          Linked asset · {ticket.assetId ? '#' + ticket.assetId : 'None'} (fixed at creation)
        </p>
      ) : (
        <AssetPicker user={user} onChange={(id) => setValue('assetId', id)} />
      )}
      {Object.entries(errors)
        .filter(([key]) => key !== 'title')
        .map(([key, value]) => (
          <p key={key} role="alert" className="text-destructive">
            {key === 'root' ? '' : key + ' · '}
            {value.message}
          </p>
        ))}
      <Button disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : ticket ? 'Save changes' : 'Raise ticket'}
      </Button>
    </form>
  )
}
