import { baseApi } from '@/api/baseApi'
export const assetApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    assets: build.query({
      query: ({ page, status, q }) => ({ url: 'work/assets', params: { page, status, q } }),
      providesTags: ['Asset'],
    }),
    saveAsset: build.mutation({
      query: (body) => ({ url: 'admin/assets', method: 'POST', body }),
      invalidatesTags: ['Asset', 'Audit', 'Summary'],
    }),
    moveAsset: build.mutation({
      query: ({ id, ...body }) => ({ url: 'admin/assets/' + id, method: 'PATCH', body }),
      invalidatesTags: ['Asset', 'Audit', 'Notification', 'Summary'],
    }),
    assetHistory: build.query({
      query: (id) => 'admin/assets/' + id + '/history',
      providesTags: ['Asset'],
    }),
    incidents: build.query({
      query: (id) => 'admin/assets/' + id + '/incidents',
      providesTags: ['Asset', 'Ticket'],
    }),
  }),
})
export const {
  useAssetsQuery,
  useSaveAssetMutation,
  useMoveAssetMutation,
  useAssetHistoryQuery,
  useIncidentsQuery,
} = assetApi
