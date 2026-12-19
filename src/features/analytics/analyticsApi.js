import { baseApi } from '@/api/baseApi'
const tags = ['Summary', 'People', 'Department', 'Asset']
export const analyticsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    workSummary: build.query({ query: () => 'work/summary', providesTags: ['Summary'] }),
    stats: build.query({ query: () => 'dashboard/stats', providesTags: ['Summary'] }),
    overview: build.query({
      query: (params) => ({ url: 'analytics/overview', params }),
      providesTags: tags,
    }),
    series: build.query({
      query: ({ name, filters }) => ({ url: 'analytics/' + name, params: filters }),
      providesTags: tags,
    }),
  }),
})
export const { useWorkSummaryQuery, useStatsQuery, useOverviewQuery, useSeriesQuery } =
  analyticsApi
