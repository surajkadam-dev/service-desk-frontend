import { baseApi } from '@/api/baseApi'
import { readDownload } from './download'

export const reportApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    reportTypes: build.query({ query: () => 'reports/types' }),
    reportHistory: build.query({
      query: (page) => ({ url: 'reports/history', params: { page } }),
      providesTags: ['ReportHistory'],
    }),
    previewReport: build.mutation({
      query: (body) => ({ url: 'reports/preview', method: 'POST', body }),
      invalidatesTags: ['ReportHistory', 'Audit'],
    }),
    downloadReport: build.mutation({
      async queryFn(body, api, options, send) {
        const result = await send({
          url: 'reports/download',
          method: 'POST',
          body,
          responseHandler: (response) => readDownload(response, body.format),
        })
        if (result.error) return { error: result.error }
        if (!result.data)
          return { error: { status: 'CUSTOM_ERROR', error: 'Invalid report file' } }
        return { data: result.data }
      },
      invalidatesTags: ['ReportHistory', 'Audit'],
    }),
  }),
})
export const {
  useReportTypesQuery,
  useReportHistoryQuery,
  usePreviewReportMutation,
  useDownloadReportMutation,
} = reportApi
