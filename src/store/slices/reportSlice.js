import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axios from 'axios'
import { API_URL } from '@/utils/apiConfig'
import { authorized, currentScope } from '@/utils/sessionManager'
import { getApiError } from '@/utils/errorHandler'
import { readDownload } from '@/features/reports/download'

export const fetchReportTypes = createAsyncThunk(
  'report/fetchReportTypes',
  async (_, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/reports/types', options),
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

export const fetchReportHistory = createAsyncThunk(
  'report/fetchReportHistory',
  async (page, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/reports/history', { ...options, params: { page } }),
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

export const previewReport = createAsyncThunk(
  'report/previewReport',
  async (body, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.post(API_URL + '/reports/preview', body, options),
        dispatch,
        { signal },
      )
      return data
    } catch (error) {
      const { status } = await getApiError(error)
      return rejectWithValue({ status })
    }
  },
  {
    condition: (_, { getState }) =>
      !getState().report.preview.loading && !getState().report.download.loading,
  },
)

export const downloadReport = createAsyncThunk(
  'report/downloadReport',
  async (body, { dispatch, signal, rejectWithValue }) => {
    try {
      const owner = currentScope()
      const { data, headers } = await authorized(
        (options) =>
          axios.post(API_URL + '/reports/download', body, {
            ...options,
            responseType: 'blob',
          }),
        dispatch,
        { signal },
      )
      // Resolve only file metadata. The binary never enters Redux.
      const response = new Response(data, { headers: headers.toJSON() })
      const result = await readDownload(
        response,
        body.format,
        AbortSignal.any([signal, owner]),
      )
      return result ?? rejectWithValue({ status: 'CUSTOM_ERROR' })
    } catch (error) {
      const { status } = await getApiError(error)
      return rejectWithValue({ status })
    }
  },
  {
    condition: (_, { getState }) =>
      !getState().report.preview.loading && !getState().report.download.loading,
  },
)

const initialState = {
  revision: 0,
  types: { loading: false, error: null, requestId: null, data: null, key: null },
  history: { loading: false, error: null, requestId: null, data: null, key: null },
  preview: { loading: false, error: null, requestId: null, data: null, filters: null },
  download: { loading: false, error: null, requestId: null },
}
const reportSlice = createSlice({
  name: 'report',
  initialState,
  reducers: {
    resetReports: () => initialState,
    clearErrors(state) {
      state.types.error = null
      state.history.error = null
      state.preview.error = null
      state.download.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReportTypes.pending, (state, action) => {
        const request = state.types
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchReportTypes.fulfilled, (state, action) => {
        const request = state.types
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchReportTypes.rejected, (state, action) => {
        const request = state.types
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403) request.data = null
      })
      .addCase(fetchReportHistory.pending, (state, action) => {
        const request = state.history
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchReportHistory.fulfilled, (state, action) => {
        const request = state.history
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchReportHistory.rejected, (state, action) => {
        const request = state.history
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403) request.data = null
      })
      .addCase(previewReport.pending, (state, action) => {
        const request = state.preview
        request.data = null
        request.filters = action.meta.arg
        state.download.error = null
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(previewReport.fulfilled, (state, action) => {
        const request = state.preview
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
        state.revision++
      })
      .addCase(previewReport.rejected, (state, action) => {
        const request = state.preview
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        state.revision++
      })
      .addCase(downloadReport.pending, (state, action) => {
        const request = state.download

        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(downloadReport.fulfilled, (state, action) => {
        const request = state.download
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null

        state.revision++
      })
      .addCase(downloadReport.rejected, (state, action) => {
        const request = state.download
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        state.revision++
      })
  },
})
export const { clearErrors, resetReports } = reportSlice.actions
export default reportSlice.reducer
