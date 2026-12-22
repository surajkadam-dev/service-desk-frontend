import axios from 'axios'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { API_URL } from '@/utils/apiConfig'
import { getApiError } from '@/utils/errorHandler'
import { authorized } from '@/utils/sessionManager'

const queuePaths = {
  ADMIN: '/tickets',
  ENGINEER: '/tickets/assigned',
  EMPLOYEE: '/tickets/me',
}

export const fetchDashboardStats = createAsyncThunk(
  'dashboard/stats',
  async (_, { getState, dispatch, signal, rejectWithValue }) => {
    const role = getState().user.user.role
    const path = role === 'ADMIN' ? '/dashboard/stats' : '/work/summary'

    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + path, options),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
  {
    condition: (_, { getState }) => {
      const { user, dashboard } = getState()
      return Object.hasOwn(queuePaths, user.user?.role) && !dashboard.stats.loading
    },
  },
)

export const fetchRecentTickets = createAsyncThunk(
  'dashboard/recent',
  async (_, { getState, dispatch, signal, rejectWithValue }) => {
    const role = getState().user.user.role
    const path = queuePaths[role]
    const params = { page: 0, size: 5, sort: 'updatedAt', direction: 'desc' }
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + path, { ...options, params }),
        dispatch,
        { signal, read: true },
      )
      return data.items ?? []
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
  {
    condition: (_, { getState }) => {
      const { user, dashboard } = getState()
      return Object.hasOwn(queuePaths, user.user?.role) && !dashboard.recent.loading
    },
  },
)

export const fetchDashboardOverview = createAsyncThunk(
  'dashboard/overview',
  async (_, { dispatch, signal, rejectWithValue }) => {
    const path = '/analytics/overview'

    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + path, options),
        dispatch,
        { signal, read: true },
      )
      return { trends: data.trends, priority: data.priority }
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
  {
    condition: (_, { getState }) => {
      const { user, dashboard } = getState()
      return user.user?.role === 'ADMIN' && !dashboard.overview.loading
    },
  },
)

export const updateAvailability = createAsyncThunk(
  'dashboard/updateAvailability',
  async (available, { dispatch, signal, rejectWithValue }) => {
    try {
      await authorized(
        (options) =>
          axios.patch(API_URL + '/work/availability', null, {
            ...options,
            params: { available },
          }),
        dispatch,
        { signal },
      )
      return available
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
  {
    condition: (available, { getState }) =>
      typeof available === 'boolean' &&
      getState().user.user?.role === 'ENGINEER' &&
      !getState().dashboard.saving,
  },
)

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    stats: { data: null, loading: false, error: null, requestId: null },
    recent: { data: null, loading: false, error: null, requestId: null },
    overview: { data: null, loading: false, error: null, requestId: null },
    saving: false,
    availabilityRequest: null,
    available: null,
  },
  reducers: {
    clearErrors(state) {
      state.stats.error = null
      state.recent.error = null
      state.overview.error = null
    },
  },
  extraReducers: (builder) => {
    builder

      .addCase(fetchDashboardStats.pending, (state, action) => {
        state.stats.loading = true
        state.stats.error = null
        state.stats.requestId = action.meta.requestId
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        if (state.stats.requestId !== action.meta.requestId) return
        state.stats.loading = false
        state.stats.requestId = null
        state.stats.data = action.payload
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        if (state.stats.requestId !== action.meta.requestId) return
        state.stats.loading = false
        state.stats.requestId = null
        if (!action.meta.aborted) state.stats.error = action.payload?.status ?? 'FETCH_ERROR'
      })

      .addCase(fetchRecentTickets.pending, (state, action) => {
        state.recent.loading = true
        state.recent.error = null
        state.recent.requestId = action.meta.requestId
      })
      .addCase(fetchRecentTickets.fulfilled, (state, action) => {
        if (state.recent.requestId !== action.meta.requestId) return
        state.recent.loading = false
        state.recent.requestId = null
        state.recent.data = action.payload
      })
      .addCase(fetchRecentTickets.rejected, (state, action) => {
        if (state.recent.requestId !== action.meta.requestId) return
        state.recent.loading = false
        state.recent.requestId = null
        if (!action.meta.aborted) state.recent.error = action.payload?.status ?? 'FETCH_ERROR'
      })

      .addCase(fetchDashboardOverview.pending, (state, action) => {
        state.overview.loading = true
        state.overview.error = null
        state.overview.requestId = action.meta.requestId
      })
      .addCase(fetchDashboardOverview.fulfilled, (state, action) => {
        if (state.overview.requestId !== action.meta.requestId) return
        state.overview.loading = false
        state.overview.requestId = null
        state.overview.data = action.payload
      })
      .addCase(fetchDashboardOverview.rejected, (state, action) => {
        if (state.overview.requestId !== action.meta.requestId) return
        state.overview.loading = false
        state.overview.requestId = null
        if (!action.meta.aborted)
          state.overview.error = action.payload?.status ?? 'FETCH_ERROR'
      })
      .addCase(updateAvailability.pending, (state, action) => {
        state.saving = true
        state.availabilityRequest = action.meta.requestId
      })
      .addCase(updateAvailability.fulfilled, (state, action) => {
        if (state.availabilityRequest !== action.meta.requestId) return
        state.saving = false
        state.availabilityRequest = null
        state.available = action.payload
      })
      .addCase(updateAvailability.rejected, (state, action) => {
        if (state.availabilityRequest !== action.meta.requestId) return
        state.saving = false
        state.availabilityRequest = null
      })
  },
})
export const { clearErrors } = dashboardSlice.actions
export default dashboardSlice.reducer
