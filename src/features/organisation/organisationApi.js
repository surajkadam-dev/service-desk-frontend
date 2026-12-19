import { baseApi } from '@/api/baseApi'
const peopleTags = ['People', 'Matches', 'Audit']
export const organisationApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    directory: build.query({
      query: ({ engineers, page, sort, direction }) => ({
        url: engineers ? 'users/engineers' : 'users',
        params: { page, sort, direction, size: 20 },
      }),
      providesTags: ['People'],
    }),
    people: build.query({
      query: (params) => ({ url: 'admin/people', params }),
      providesTags: ['People'],
    }),
    role: build.mutation({
      query: ({ id, role }) => ({
        url: 'users/' + id + '/role',
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: [...peopleTags, 'Profile'],
    }),
    account: build.mutation({
      query: ({ id, ...body }) => ({ url: 'admin/people/' + id, method: 'PATCH', body }),
      invalidatesTags: [...peopleTags, 'Profile'],
    }),
    engineer: build.mutation({
      query: ({ id, ...body }) => ({ url: 'admin/engineers/' + id, method: 'PUT', body }),
      invalidatesTags: peopleTags,
    }),
    availability: build.mutation({
      query: (available) => ({
        url: 'work/availability',
        method: 'PATCH',
        params: { available },
      }),
      invalidatesTags: peopleTags,
    }),
    departments: build.query({
      query: () => 'admin/departments',
      providesTags: ['Department'],
    }),
    saveDepartment: build.mutation({
      query: (body) => ({ url: 'admin/departments', method: 'POST', body }),
      invalidatesTags: ['Department', 'Audit'],
    }),
    catalogue: build.query({
      query: (kind) => ({ url: 'work/catalogue', params: { kind } }),
      providesTags: ['Catalogue'],
    }),
    saveCode: build.mutation({
      query: (body) => ({ url: 'admin/catalogue', method: 'PUT', body }),
      invalidatesTags: ['Catalogue', 'Matches', 'Audit'],
    }),
  }),
})
export const {
  useDirectoryQuery,
  usePeopleQuery,
  useRoleMutation,
  useAccountMutation,
  useEngineerMutation,
  useAvailabilityMutation,
  useDepartmentsQuery,
  useSaveDepartmentMutation,
  useCatalogueQuery,
  useSaveCodeMutation,
} = organisationApi
