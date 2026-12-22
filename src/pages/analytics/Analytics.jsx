import { useEffect, useMemo, useState } from 'react'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import PageHeader from '@/components/common/PageHeader'
import Feedback from '@/components/feedback/Feedback'
import { Button } from '@/components/ui/button'
import { useDispatch } from 'react-redux'
import useRecords from '@/utils/useRecords'
import {
  fetchAnalyticsOverview,
  fetchAnalyticsSeries,
  resetAnalytics,
} from '@/store/slices/analyticsSlice'
import ChartPanel from '@/features/analytics/ChartPanel'
import { charts } from '@/features/analytics/charts'
import { dateRange, filterSchema } from '@/features/analytics/filters'
import { message, resolutionPoints, overviewItems } from '@/features/analytics/format'
import Metrics from '@/features/analytics/Metrics'
import FilterFields from '@/features/analytics/FilterFields'
import { calendar } from '@/features/assets/schemas'

function defaults() {
  return { ...dateRange(), grouping: 'DAY' }
}
function Filters({ apply }) {
  const form = useForm({ resolver: zodResolver(filterSchema()), defaultValues: defaults() })
  return (
    <FormProvider {...form}>
      <form
        noValidate
        className="space-y-4 rounded-lg border bg-card p-4"
        onSubmit={form.handleSubmit(apply)}
      >
        <FilterFields />
        <div className="flex gap-2">
          <Button>Apply filters</Button>
          <Button
            variant="outline"
            type="button"
            onClick={() => {
              const next = defaults()
              form.reset(next)
              apply(next)
            }}
          >
            Reset
          </Button>
        </div>
      </form>
    </FormProvider>
  )
}
function Series({ filters, name, setName, trends }) {
  const params = useMemo(() => ({ name, filters }), [name, filters])
  const { currentData, error, refetch } = useRecords(
    'analytics',
    'series',
    fetchAnalyticsSeries,
    params,
  )
  return (
    <>
      <label className="block text-sm font-semibold">
        Breakdown
        <select
          className="desk-control ml-3"
          value={name}
          onChange={(e) => setName(e.target.value)}
        >
          {Object.entries(charts).map(([key, item]) => (
            <option key={key} value={key}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      {error ? (
        <Feedback
          title="Unable to load breakdown"
          message={message(error)}
          onRetry={refetch}
        />
      ) : currentData ? (
        <ChartPanel
          name={name}
          rows={
            name === 'resolution-trends' ? resolutionPoints(currentData, trends) : currentData
          }
        />
      ) : (
        <p role="status">Loading breakdown…</p>
      )}
    </>
  )
}
export default function Analytics() {
  const [name, setName] = useState('ticket-trends')
  const [filters, setFilters] = useState(defaults)
  const dispatch = useDispatch()
  useEffect(
    () => () => {
      dispatch(resetAnalytics())
    },
    [dispatch],
  )
  const {
    currentData: data,
    error,
    refetch,
  } = useRecords('analytics', 'overview', fetchAnalyticsOverview, filters)
  return (
    <>
      <PageHeader
        title="Analytics"
        description="Ticket metrics use the selected creation period. Week groups begin on Monday."
      >
        <Button asChild variant="outline">
          <Link to="/reports">Reports</Link>
        </Button>
      </PageHeader>
      <div className="space-y-5">
        <Filters apply={setFilters} />
        {error ? (
          <Feedback
            title="Unable to load analytics"
            message={message(error)}
            onRetry={refetch}
          />
        ) : !data?.metrics ? (
          <p role="status">Loading metrics…</p>
        ) : (
          <>
            <h2 className="font-semibold">
              Tickets · {calendar(filters.fromDate)} – {calendar(filters.toDate)} UTC
            </h2>
            <Metrics items={overviewItems(data.metrics)} />
            <Series filters={filters} name={name} setName={setName} trends={data.trends} />
            <h2 className="font-semibold">Current inventory</h2>
            <p className="text-sm text-muted-foreground">
              Only department and asset type apply to inventory. The active engineer count is
              organisation-wide.
            </p>
            <Metrics
              items={{
                Assets: data.metrics.assets,
                'Under maintenance': data.metrics.maintenance,
                'Warranties expiring in 30 days': data.metrics.expiring,
                'Active engineers': data.metrics.engineers,
              }}
            />
          </>
        )}
      </div>
    </>
  )
}
