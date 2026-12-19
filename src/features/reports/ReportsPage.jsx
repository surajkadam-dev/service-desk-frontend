import Feedback from '@/components/feedback/Feedback'
import PageHeader from '@/components/common/PageHeader'
import Panel from '@/components/common/Panel'
import { message } from '@/features/analytics/format'
import { useReportTypesQuery, usePreviewReportMutation } from './reportApi'
import ReportHistory from './ReportHistory'
import ReportForm from './ReportForm'
import ReportPreview from './ReportPreview'

export default function ReportsPage() {
  const types = useReportTypesQuery()
  const [preview, { data, error, isLoading, originalArgs, requestId }] =
    usePreviewReportMutation()
  return (
    <>
      <PageHeader
        title="Reports"
        description="Preview a report and download the full result as PDF, XLSX or CSV."
      >
        {types.data?.length > 0 && !isLoading && (
          <Panel
            primary
            label={originalArgs ? 'Change report' : 'Configure report'}
            title="Configure report"
          >
            {(close) => (
              <ReportForm
                types={types.data}
                initial={originalArgs}
                submit={(values) => {
                  close()
                  preview(values)
                }}
              />
            )}
          </Panel>
        )}
      </PageHeader>
      {types.error ? (
        <Feedback title="Unable to load report types" onRetry={types.refetch} />
      ) : types.isLoading ? (
        <p role="status">Loading reports…</p>
      ) : !types.data?.length ? (
        <Feedback title="No reports available" />
      ) : isLoading ? (
        <p role="status">Preparing preview…</p>
      ) : error ? (
        <Feedback
          title="Preview unavailable"
          message={message(error)}
          onRetry={() => preview(originalArgs)}
        />
      ) : data ? (
        <ReportPreview key={requestId} request={originalArgs} rows={data} />
      ) : (
        <Feedback
          title="Choose a report"
          message="Configure the period and filters to see up to 25 rows here."
        />
      )}
      <ReportHistory />
    </>
  )
}
