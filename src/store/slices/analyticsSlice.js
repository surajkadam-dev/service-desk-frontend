import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axios from 'axios'
import { API_URL } from '@/utils/apiConfig'
import { authorized } from '@/utils/sessionManager'
import { getApiError } from '@/utils/errorHandler'
import { charts } from '@/features/analytics/charts'

export const fetchAnalyticsOverview = createAsyncThunk(
  'analytics/fetchAnalyticsOverview',
  async (filters, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) =>
          axios.get(API_URL + '/analytics/overview', { ...options, params: filters }),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      const { status } = await getApiError(error)
      return rejectWithValue({ status })
    }
  },
)

export const fetchAnalyticsSeries = createAsyncThunk(
  'analytics/fetchAnalyticsSeries',
  async ({ name, filters }, { dispatch, signal, rejectWithValue }) => {
    if (!Object.hasOwn(charts, name)) return rejectWithValue({ status: 400 })
    try {
      const { data } = await authorized(
        (options) =>
          axios.get(API_URL + '/analytics/' + name, { ...options, params: filters }),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      const { status } = await getApiError(error)
      return rejectWithValue({ status })
    }
  },
)

const initialState = {
  overview: { loading: false, error: null, requestId: null, data: null, key: null },
  series: { loading: false, error: null, requestId: null, data: null, key: null },
}
const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    resetAnalytics: () => initialState,
    clearErrors(state) {
      state.overview.error = null
      state.series.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnalyticsOverview.pending, (state, action) => {
        const request = state.overview
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchAnalyticsOverview.fulfilled, (state, action) => {
        const request = state.overview
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchAnalyticsOverview.rejected, (state, action) => {
        const request = state.overview
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403) request.data = null
      })
      .addCase(fetchAnalyticsSeries.pending, (state, action) => {
        const request = state.series
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchAnalyticsSeries.fulfilled, (state, action) => {
        const request = state.series
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchAnalyticsSeries.rejected, (state, action) => {
        const request = state.series
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403) request.data = null
      })
  },
})
export const { clearErrors, resetAnalytics } = analyticsSlice.actions
export default analyticsSlice.reducer
