import { useForm, useWatch, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import Control from '@/components/forms/Control'
import FilterFields from '@/features/analytics/FilterFields'
import { filterSchema, dateRange, FORMATS } from '@/features/analytics/filters'
import { title } from '@/features/analytics/format'
export default function ReportForm({ types, initial, submit }) {
  const form = useForm({
    resolver: zodResolver(filterSchema(types)),
    defaultValues: initial ?? { ...dateRange(), reportType: types[0], format: 'PDF' },
  })
  const type = useWatch({ control: form.control, name: 'reportType' })
  return (
    <FormProvider {...form}>
      <form noValidate className="space-y-4 text-sm" onSubmit={form.handleSubmit(submit)}>
        <Control name="reportType" label="Report type">
          {types.map((value) => (
            <option key={value} value={value}>
              {title(value)}
            </option>
          ))}
        </Control>
        <Control name="format" label="File format">
          {FORMATS.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </Control>
        <FilterFields report />
        {type === 'ASSET_INVENTORY' && (
          <p>Inventory shows current assets. Both dates are required by the service.</p>
        )}
        {type === 'ASSET_MAINTENANCE' && <p>Dates apply to maintenance records.</p>}
        <p className="text-muted-foreground">
          Preview up to 25 rows. Narrow the selection if the report exceeds 1,000 rows.
        </p>
        <Button disabled={form.formState.isSubmitting}>Preview report</Button>
      </form>
    </FormProvider>
  )
}
