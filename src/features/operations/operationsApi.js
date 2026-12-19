import { baseApi } from '@/api/baseApi'
export const operationsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    policies: build.query({ query: () => 'admin/policies', providesTags: ['Policy'] }),
    savePolicy: build.mutation({
      query: (body) => ({ url: 'admin/policies', method: 'PUT', body }),
      invalidatesTags: ['Policy', 'Audit'],
    }),
    escalations: build.query({
      query: (page) => ({ url: 'admin/escalations', params: { page } }),
    }),
    audit: build.query({
      query: (params) => ({ url: 'admin/audit', params }),
      providesTags: ['Audit'],
    }),
    notifications: build.query({
      query: (page) => ({ url: 'work/notifications', params: { page } }),
      providesTags: ['Notification'],
    }),
    unread: build.query({
      query: () => 'work/notifications/unread',
      providesTags: ['Notification'],
    }),
    markRead: build.mutation({
      query: (notificationId) => ({
        url: 'work/notifications',
        method: 'PATCH',
        params: { notificationId },
      }),
      invalidatesTags: ['Notification'],
    }),
  }),
})
export const {
  usePoliciesQuery,
  useSavePolicyMutation,
  useEscalationsQuery,
  useAuditQuery,
  useNotificationsQuery,
  useUnreadQuery,
  useMarkReadMutation,
} = operationsApi
