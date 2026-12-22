import Feedback from '@/components/feedback/Feedback'
import PageHeader from '@/components/common/PageHeader'
import Panel from '@/components/common/Panel'
import { message } from '@/features/analytics/format'
import { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import useRecords from '@/utils/useRecords'
import { fetchReportTypes, previewReport, resetReports } from '@/store/slices/reportSlice'
import ReportHistory from '@/features/reports/ReportHistory'
import ReportForm from '@/features/reports/ReportForm'
import ReportPreview from '@/features/reports/ReportPreview'

export default function Reports() {
  const dispatch = useDispatch()
  const {
    currentData: types,
    error: typesError,
    refetch,
  } = useRecords('report', 'types', fetchReportTypes)
  const { data, error, loading, filters } = useSelector((state) => state.report.preview)
  const downloading = useSelector((state) => state.report.download.loading)
  useEffect(
    () => () => {
      dispatch(resetReports())
    },
    [dispatch],
  )
  return (
    <>
      <PageHeader
        title="Reports"
        description="Preview a report and download the full result as PDF, XLSX or CSV."
      >
        {types?.length > 0 && !loading && !downloading && (
          <Panel
            primary
            label={filters ? 'Change report' : 'Configure report'}
            title="Configure report"
          >
            {(close) => (
              <ReportForm
                types={types}
                initial={filters}
                submit={(values) => {
                  close()
                  dispatch(previewReport(values))
                }}
              />
            )}
          </Panel>
        )}
      </PageHeader>
      {typesError ? (
        <Feedback title="Unable to load report types" onRetry={refetch} />
      ) : !types ? (
        <p role="status">Loading reports…</p>
      ) : !types.length ? (
        <Feedback title="No reports available" />
      ) : loading ? (
        <p role="status">Preparing preview…</p>
      ) : error ? (
        <Feedback
          title="Preview unavailable"
          message={message({ status: error })}
          onRetry={() => dispatch(previewReport(filters))}
        />
      ) : data ? (
        <ReportPreview request={filters} rows={data} />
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
