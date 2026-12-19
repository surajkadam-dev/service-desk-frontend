import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQuery } from './baseQuery'
// Each feature injects its own endpoints into this shared cache.
export const baseApi = createApi({
  reducerPath: 'deskApi',
  baseQuery,
  tagTypes: [
    'Profile',
    'Session',
    'Ticket',
    'History',
    'Summary',
    'Notification',
    'Matches',
    'Asset',
    'Catalogue',
    'Department',
    'People',
    'Registrations',
    'Audit',
    'Policy',
    'ReportHistory',
  ],
  endpoints: () => ({}),
})
