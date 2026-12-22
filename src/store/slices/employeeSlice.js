import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axios from 'axios'
import { API_URL } from '@/utils/apiConfig'
import { authorized } from '@/utils/sessionManager'
import { getApiError } from '@/utils/errorHandler'

export const fetchEmployees = createAsyncThunk(
  'employee/fetchEmployees',
  async (params, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/users', { ...options, params }),
        dispatch,
        { signal, read: true },
      )
      return data || null
    } catch (error) {
      const failure = await getApiError(error)
      return rejectWithValue(failure)
    }
  },
)

export const fetchStaff = createAsyncThunk(
  'employee/fetchStaff',
  async (params, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/admin/people', { ...options, params }),
        dispatch,
        { signal, read: true },
      )
      return data || null
    } catch (error) {
      const failure = await getApiError(error)
      return rejectWithValue(failure)
    }
  },
)

export const changeRole = createAsyncThunk(
  'employee/changeRole',
  async ({ id, role }, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.patch(API_URL + '/users/' + id + '/role', { role }, options),
        dispatch,
        { signal },
      )
      return data || null
    } catch (error) {
      const failure = await getApiError(error)
      return rejectWithValue(failure)
    }
  },
)

export const updateAccount = createAsyncThunk(
  'employee/updateAccount',
  async ({ id, active, departmentId }, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) =>
          axios.patch(API_URL + '/admin/people/' + id, { active, departmentId }, options),
        dispatch,
        { signal },
      )
      return data || null
    } catch (error) {
      const failure = await getApiError(error)
      return rejectWithValue(failure)
    }
  },
)

const employeeSlice = createSlice({
  name: 'employee',
  initialState: {
    revision: 0,
    directory: { loading: false, error: null, requestId: null, data: null, key: null },
    people: { loading: false, error: null, requestId: null, data: null, key: null },
    role: { loading: false, error: null, requestId: null },
    account: { loading: false, error: null, requestId: null },
  },
  reducers: {
    clearErrors(state) {
      state.directory.error = null
      state.people.error = null
      state.role.error = null
      state.account.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state, action) => {
        const request = state.directory
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        const request = state.directory
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        const request = state.directory
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403) request.data = null
      })
      .addCase(fetchStaff.pending, (state, action) => {
        const request = state.people
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchStaff.fulfilled, (state, action) => {
        const request = state.people
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchStaff.rejected, (state, action) => {
        const request = state.people
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403) request.data = null
      })
      .addCase(changeRole.pending, (state, action) => {
        const request = state.role

        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(changeRole.fulfilled, (state, action) => {
        const request = state.role
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        state.revision++
      })
      .addCase(changeRole.rejected, (state, action) => {
        const request = state.role
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 409) state.revision++
      })
      .addCase(updateAccount.pending, (state, action) => {
        const request = state.account

        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(updateAccount.fulfilled, (state, action) => {
        const request = state.account
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        state.revision++
      })
      .addCase(updateAccount.rejected, (state, action) => {
        const request = state.account
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 409) state.revision++
      })
  },
})
export const { clearErrors } = employeeSlice.actions
export default employeeSlice.reducer
