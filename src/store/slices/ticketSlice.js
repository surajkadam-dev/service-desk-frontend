import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axios from 'axios'
import { API_URL } from '@/utils/apiConfig'
import { authorized } from '@/utils/sessionManager'
import { getApiError } from '@/utils/errorHandler'

const queuePaths = { all: '/tickets', mine: '/tickets/me', assigned: '/tickets/assigned' }

export const fetchTickets = createAsyncThunk(
  'ticket/fetchTickets',
  async ({ scope, params }, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + queuePaths[scope], { ...options, params }),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const fetchTicketDetails = createAsyncThunk(
  'ticket/fetchTicketDetails',
  async ({ id }, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/tickets/' + id, options),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const fetchTicketHistory = createAsyncThunk(
  'ticket/fetchTicketHistory',
  async ({ id, page }, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) =>
          axios.get(API_URL + '/tickets/' + id + '/history', { ...options, params: { page } }),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const fetchRecommendations = createAsyncThunk(
  'ticket/fetchRecommendations',
  async (id, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/tickets/' + id + '/recommendations', options),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const fetchTicketCategories = createAsyncThunk(
  'ticket/fetchTicketCategories',
  async (_, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) =>
          axios.get(API_URL + '/work/catalogue', { ...options, params: { kind: 'CATEGORY' } }),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const fetchTicketAssets = createAsyncThunk(
  'ticket/fetchTicketAssets',
  async ({ page, q }, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) =>
          axios.get(API_URL + '/work/assets', {
            ...options,
            params: { page, q, status: 'ASSIGNED' },
          }),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const createTicket = createAsyncThunk(
  'ticket/createTicket',
  async (body, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.post(API_URL + '/tickets', body, options),
        dispatch,
        { signal },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
  { condition: (_, { getState }) => !getState().ticket.create.loading },
)

export const updateTicket = createAsyncThunk(
  'ticket/updateTicket',
  async ({ id, body }, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.patch(API_URL + '/tickets/' + id, body, options),
        dispatch,
        { signal },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
  { condition: (_, { getState }) => !getState().ticket.edit.loading },
)

export const transitionTicket = createAsyncThunk(
  'ticket/transitionTicket',
  async ({ id, command, body }, { dispatch, signal, rejectWithValue }) => {
    if (!['assign', 'reassign', 'start', 'resolve', 'action'].includes(command))
      return rejectWithValue({ status: 400 })
    try {
      const { data } = await authorized(
        (options) => axios.patch(API_URL + '/tickets/' + id + '/' + command, body, options),
        dispatch,
        { signal },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
  { condition: (_, { getState }) => !getState().ticket.transition.loading },
)

export const addComment = createAsyncThunk(
  'ticket/addComment',
  async ({ id, body }, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.post(API_URL + '/tickets/' + id + '/comments', body, options),
        dispatch,
        { signal },
      )
      return data || null
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
  { condition: (_, { getState }) => !getState().ticket.comment.loading },
)

// Ignore results from superseded requests and previous sign-ins.
function start(request, action) {
  request.requestId = action.meta.requestId
  request.loading = true
  request.error = null
}
function receive(request, action) {
  if (request.requestId !== action.meta.requestId) return
  request.loading = false
  request.requestId = null
  request.data = action.payload
}
function fail(request, action) {
  if (request.requestId !== action.meta.requestId) return
  request.loading = false
  request.requestId = null
  if ([403, 404].includes(action.payload?.status)) request.data = null
  if (!action.meta.aborted) request.error = action.payload ?? { status: 'FETCH_ERROR' }
}

const ticketSlice = createSlice({
  name: 'ticket',
  initialState: {
    list: { data: null, loading: false, error: null, requestId: null, key: null },
    details: { data: null, loading: false, error: null, requestId: null, key: null },
    history: { data: null, loading: false, error: null, requestId: null, key: null },
    recommendations: { data: null, loading: false, error: null, requestId: null, key: null },
    categories: { data: null, loading: false, error: null, requestId: null, key: null },
    assets: { data: null, loading: false, error: null, requestId: null, key: null },
    create: { loading: false, error: null, requestId: null },
    edit: { loading: false, error: null, requestId: null },
    transition: { loading: false, error: null, requestId: null },
    comment: { loading: false, error: null, requestId: null },
    revision: 0,
    historyRevision: 0,
  },
  reducers: {
    releaseTicketView(state, { payload: field }) {
      if (
        ['list', 'details', 'history', 'recommendations', 'categories', 'assets'].includes(
          field,
        )
      ) {
        state[field] = { data: null, loading: false, error: null, requestId: null, key: null }
      }
    },
    clearErrors(state) {
      state.list.error = null
      state.details.error = null
      state.history.error = null
      state.recommendations.error = null
      state.categories.error = null
      state.assets.error = null
      state.create.error = null
      state.edit.error = null
      state.transition.error = null
      state.comment.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTickets.pending, (state, action) => {
        const key = JSON.stringify(action.meta.arg)
        if (state.list.key !== key) state.list.data = null
        state.list.key = key
        start(state.list, action)
      })
      .addCase(fetchTickets.fulfilled, (state, action) => receive(state.list, action))
      .addCase(fetchTickets.rejected, (state, action) => fail(state.list, action))
      .addCase(fetchTicketDetails.pending, (state, action) => {
        const key = JSON.stringify(action.meta.arg)
        if (state.details.key !== key) state.details.data = null
        state.details.key = key
        start(state.details, action)
      })
      .addCase(fetchTicketDetails.fulfilled, (state, action) => receive(state.details, action))
      .addCase(fetchTicketDetails.rejected, (state, action) => fail(state.details, action))
      .addCase(fetchTicketHistory.pending, (state, action) => {
        const key = JSON.stringify(action.meta.arg)
        if (state.history.key !== key) state.history.data = null
        state.history.key = key
        start(state.history, action)
      })
      .addCase(fetchTicketHistory.fulfilled, (state, action) => receive(state.history, action))
      .addCase(fetchTicketHistory.rejected, (state, action) => fail(state.history, action))
      .addCase(fetchRecommendations.pending, (state, action) => {
        const key = JSON.stringify(action.meta.arg)
        if (state.recommendations.key !== key) state.recommendations.data = null
        state.recommendations.key = key
        start(state.recommendations, action)
      })
      .addCase(fetchRecommendations.fulfilled, (state, action) =>
        receive(state.recommendations, action),
      )
      .addCase(fetchRecommendations.rejected, (state, action) =>
        fail(state.recommendations, action),
      )
      .addCase(fetchTicketCategories.pending, (state, action) => {
        const key = JSON.stringify(action.meta.arg)
        if (state.categories.key !== key) state.categories.data = null
        state.categories.key = key
        start(state.categories, action)
      })
      .addCase(fetchTicketCategories.fulfilled, (state, action) =>
        receive(state.categories, action),
      )
      .addCase(fetchTicketCategories.rejected, (state, action) =>
        fail(state.categories, action),
      )
      .addCase(fetchTicketAssets.pending, (state, action) => {
        const key = JSON.stringify(action.meta.arg)
        if (state.assets.key !== key) state.assets.data = null
        state.assets.key = key
        start(state.assets, action)
      })
      .addCase(fetchTicketAssets.fulfilled, (state, action) => receive(state.assets, action))
      .addCase(fetchTicketAssets.rejected, (state, action) => fail(state.assets, action))
      .addCase(createTicket.pending, (state, action) => start(state.create, action))
      .addCase(createTicket.fulfilled, (state, action) => {
        if (state.create.requestId !== action.meta.requestId) return
        state.create.loading = false
        state.create.requestId = null
        state.list.data = null
      })
      .addCase(createTicket.rejected, (state, action) => {
        if (state.create.requestId !== action.meta.requestId) return
        fail(state.create, action)
      })
      .addCase(updateTicket.pending, (state, action) => start(state.edit, action))
      .addCase(updateTicket.fulfilled, (state, action) => {
        if (state.edit.requestId !== action.meta.requestId) return
        state.edit.loading = false
        state.edit.requestId = null
        state.revision++
        state.list.data = null
        if (String(state.details.data?.id) === String(action.meta.arg.id))
          state.details.data = action.payload
      })
      .addCase(updateTicket.rejected, (state, action) => {
        if (state.edit.requestId !== action.meta.requestId) return
        fail(state.edit, action)
        if (action.payload?.status === 409) state.revision++
      })
      .addCase(transitionTicket.pending, (state, action) => start(state.transition, action))
      .addCase(transitionTicket.fulfilled, (state, action) => {
        if (state.transition.requestId !== action.meta.requestId) return
        state.transition.loading = false
        state.transition.requestId = null
        state.revision++
        state.list.data = null
        if (String(state.details.data?.id) === String(action.meta.arg.id))
          state.details.data = action.payload
      })
      .addCase(transitionTicket.rejected, (state, action) => {
        if (state.transition.requestId !== action.meta.requestId) return
        fail(state.transition, action)
        if (action.payload?.status === 409) state.revision++
      })
      .addCase(addComment.pending, (state, action) => start(state.comment, action))
      .addCase(addComment.fulfilled, (state, action) => {
        if (state.comment.requestId !== action.meta.requestId) return
        state.comment.loading = false
        state.comment.requestId = null
        state.historyRevision++
      })
      .addCase(addComment.rejected, (state, action) => {
        if (state.comment.requestId !== action.meta.requestId) return
        fail(state.comment, action)
      })
  },
})
export const { clearErrors, releaseTicketView } = ticketSlice.actions
export default ticketSlice.reducer
