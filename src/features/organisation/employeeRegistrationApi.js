import { baseApi } from '@/api/baseApi'

const path = 'admin/employee-registrations'
const affected = ['Registrations', 'Audit']
export const employeeRegistrationApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    registrations: build.query({
      query: (params) => ({ url: path, params }),
      providesTags: ['Registrations'],
      keepUnusedDataFor: 0,
    }),
    authoriseEmployee: build.mutation({
      query: (body) => ({ url: path, method: 'POST', body, cache: 'no-store' }),
      invalidatesTags: affected,
    }),
    regenerateCode: build.mutation({
      query: (id) => ({
        url: path + '/' + id + '/regenerate',
        method: 'POST',
        cache: 'no-store',
      }),
      invalidatesTags: affected,
    }),
    revokeRegistration: build.mutation({
      query: (id) => ({ url: path + '/' + id + '/revoke', method: 'PATCH' }),
      invalidatesTags: affected,
    }),
  }),
})
export const { useRegistrationsQuery } = employeeRegistrationApi
