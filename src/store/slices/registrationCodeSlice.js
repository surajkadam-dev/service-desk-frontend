import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axios from 'axios'
import { API_URL } from '@/utils/apiConfig'
import { authorized, currentScope } from '@/utils/sessionManager'
import { getApiError } from '@/utils/errorHandler'
const path = API_URL + '/admin/employee-registrations'
export const fetchRegistrations = createAsyncThunk(
  'registrationCode/fetchRegistrations',
  async (params, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(path, { ...options, params }),
        dispatch,
        { signal, read: true },
      )
      // Allow only summary fields into Redux, even if a server returns extra data.
      const items = data.items.map(
        ({ id, employeeId, email, status, createdAt, expiresAt, usedAt, revokedAt }) => ({
          id,
          employeeId,
          email,
          status,
          createdAt,
          expiresAt,
          usedAt,
          revokedAt,
        }),
      )
      return { items, page: data.page, total: data.total, size: data.size }
    } catch (error) {
      const failure = await getApiError(error)
      return rejectWithValue({ status: failure.status })
    }
  },
)

export const revokeRegistration = createAsyncThunk(
  'registrationCode/revokeRegistration',
  async (id, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.patch(path + '/' + id + '/revoke', null, options),
        dispatch,
        { signal },
      )
      return data || null
    } catch (error) {
      const failure = await getApiError(error)
      return rejectWithValue({ status: failure.status })
    }
  },
)

const registrationCodeSlice = createSlice({
  name: 'registrationCode',
  initialState: {
    revision: 0,
    records: { loading: false, error: null, requestId: null, data: null, key: null },
    revoke: { loading: false, error: null, requestId: null },
  },
  reducers: {
    codeIssued(state) {
      state.revision++
    },
    clearRegistrations(state) {
      state.records = { loading: false, error: null, requestId: null, data: null, key: null }
    },
    codeDenied(state) {
      state.records.data = null
      state.records.error = 403
    },
    codeConflict(state) {
      state.revision++
    },
    clearErrors(state) {
      state.records.error = null
      state.revoke.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRegistrations.pending, (state, action) => {
        const request = state.records
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchRegistrations.fulfilled, (state, action) => {
        const request = state.records
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchRegistrations.rejected, (state, action) => {
        const request = state.records
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403) request.data = null
      })
      .addCase(revokeRegistration.pending, (state, action) => {
        const request = state.revoke

        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(revokeRegistration.fulfilled, (state, action) => {
        const request = state.revoke
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        state.revision++
      })
      .addCase(revokeRegistration.rejected, (state, action) => {
        const request = state.revoke
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 409) state.revision++
      })
  },
})
export const { clearErrors, codeIssued, codeDenied, codeConflict, clearRegistrations } =
  registrationCodeSlice.actions
export default registrationCodeSlice.reducer

// A manual thunk returns the one-time code directly to the open dialog.
export const issueRegistrationCode =
  ({ id, employeeId, email }) =>
  async (dispatch) => {
    const owner = currentScope()
    const url = id == null ? path : path + '/' + id + '/regenerate'
    const body = id == null ? { employeeId, email } : null
    try {
      const { data } = await authorized(
        (options) =>
          axios.post(url, body, { ...options, fetchOptions: { cache: 'no-store' } }),
        dispatch,
      )
      owner.throwIfAborted()
      dispatch(codeIssued())
      return data
    } catch (error) {
      const failure = await getApiError(error)
      if (!owner.aborted && failure.status === 403) dispatch(codeDenied())
      if (!owner.aborted && failure.status === 409) dispatch(codeConflict())
      throw failure
    }
  }
