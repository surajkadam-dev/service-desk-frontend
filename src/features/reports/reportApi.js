import {
  fetchReportTypes,
  fetchReportHistory,
  previewReport,
  downloadReport,
} from '@/store/slices/reportSlice'

// Preserve the existing integration entry points while using the same thunks as the UI.
export const reportApi = {
  endpoints: {
    reportTypes: { initiate: () => fetchReportTypes() },
    reportHistory: { initiate: (page) => fetchReportHistory(page) },
    previewReport: { initiate: (body) => previewReport(body) },
    downloadReport: { initiate: (body) => downloadReport(body) },
  },
}
