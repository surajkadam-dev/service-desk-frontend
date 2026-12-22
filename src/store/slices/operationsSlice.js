import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axios from 'axios'
import { API_URL } from '@/utils/apiConfig'
import { authorized } from '@/utils/sessionManager'
import { getApiError } from '@/utils/errorHandler'

export const fetchPolicies = createAsyncThunk(
  'operations/fetchPolicies',
  async (_, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/admin/policies', options),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const fetchEscalations = createAsyncThunk(
  'operations/fetchEscalations',
  async (page, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) =>
          axios.get(API_URL + '/admin/escalations', { ...options, params: { page } }),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const fetchAuditLogs = createAsyncThunk(
  'operations/fetchAuditLogs',
  async (params, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/admin/audit', { ...options, params }),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const savePolicy = createAsyncThunk(
  'operations/savePolicy',
  async (
    { priority, responseMinutes, resolutionMinutes },
    { dispatch, signal, rejectWithValue },
  ) => {
    try {
      await authorized(
        (options) =>
          axios.put(
            API_URL + '/admin/policies',
            { priority, responseMinutes, resolutionMinutes },
            options,
          ),
        dispatch,
        { signal },
      )
      return null
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
  { condition: (_, { getState }) => !getState().operations.save.loading },
)

const initialState = {
  revision: 0,
  policies: { loading: false, error: null, requestId: null, data: null, key: null },
  escalations: { loading: false, error: null, requestId: null, data: null, key: null },
  audit: { loading: false, error: null, requestId: null, data: null, key: null },
  save: { loading: false, error: null, requestId: null },
}
const operationsSlice = createSlice({
  name: 'operations',
  initialState,
  reducers: {
    resetOperations: () => initialState,
    clearErrors(state) {
      state.policies.error = null
      state.escalations.error = null
      state.audit.error = null
      state.save.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPolicies.pending, (state, action) => {
        const request = state.policies
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchPolicies.fulfilled, (state, action) => {
        const request = state.policies
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchPolicies.rejected, (state, action) => {
        const request = state.policies
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403) request.data = null
      })
      .addCase(fetchEscalations.pending, (state, action) => {
        const request = state.escalations
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchEscalations.fulfilled, (state, action) => {
        const request = state.escalations
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchEscalations.rejected, (state, action) => {
        const request = state.escalations
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403) request.data = null
      })
      .addCase(fetchAuditLogs.pending, (state, action) => {
        const request = state.audit
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchAuditLogs.fulfilled, (state, action) => {
        const request = state.audit
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchAuditLogs.rejected, (state, action) => {
        const request = state.audit
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403) request.data = null
      })
      .addCase(savePolicy.pending, (state, action) => {
        const request = state.save

        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(savePolicy.fulfilled, (state, action) => {
        const request = state.save
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        state.revision++
      })
      .addCase(savePolicy.rejected, (state, action) => {
        const request = state.save
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 409) state.revision++
      })
  },
})
export const { clearErrors, resetOperations } = operationsSlice.actions
export default operationsSlice.reducer
