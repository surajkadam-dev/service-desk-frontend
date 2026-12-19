import { baseApi } from '@/api/baseApi'

const queuePaths = { all: 'tickets', mine: 'tickets/me', assigned: 'tickets/assigned' }
const tag = (type, id) => ({ type, id: String(id) })
const queue = tag('Ticket', 'LIST')
function affected(result, error, { id }) {
  if (error && error.status !== 409) return []
  return [queue, tag('Ticket', id), tag('History', id), 'Summary', 'Notification', 'Matches']
}
export const ticketApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    tickets: build.query({
      query: ({ scope, params }) => ({ url: queuePaths[scope], params }),
      providesTags: [queue],
    }),
    ticket: build.query({
      query: ({ id }) => 'tickets/' + id,
      providesTags: (_, __, { id }) => [tag('Ticket', id)],
    }),
    history: build.query({
      query: ({ id, page }) => ({ url: 'tickets/' + id + '/history', params: { page } }),
      providesTags: (_, __, { id }) => [tag('History', id)],
    }),
    matches: build.query({
      query: (id) => 'tickets/' + id + '/recommendations',
      providesTags: ['Matches'],
      keepUnusedDataFor: 0,
    }),
    categories: build.query({
      query: () => ({ url: 'work/catalogue', params: { kind: 'CATEGORY' } }),
      providesTags: ['Catalogue'],
    }),
    assetsForTicket: build.query({
      query: ({ page, q }) => ({
        url: 'work/assets',
        params: { status: 'ASSIGNED', page, q },
      }),
      providesTags: ['Asset'],
    }),
    createTicket: build.mutation({
      query: (body) => ({ url: 'tickets', method: 'POST', body }),
      invalidatesTags: [queue, 'Summary', 'Notification', 'Matches'],
    }),
    editTicket: build.mutation({
      query: ({ id, body }) => ({ url: 'tickets/' + id, method: 'PATCH', body }),
      invalidatesTags: affected,
    }),
    transition: build.mutation({
      query: ({ id, command, body }) => ({
        url: 'tickets/' + id + '/' + command,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: affected,
    }),
    comment: build.mutation({
      query: ({ id, body }) => ({ url: 'tickets/' + id + '/comments', method: 'POST', body }),
      invalidatesTags: (_, __, { id }) => [tag('History', id), 'Notification'],
    }),
  }),
})
export const {
  useTicketsQuery,
  useTicketQuery,
  useHistoryQuery,
  useMatchesQuery,
  useCategoriesQuery,
  useAssetsForTicketQuery,
  useCreateTicketMutation,
  useEditTicketMutation,
  useTransitionMutation,
  useCommentMutation,
} = ticketApi
