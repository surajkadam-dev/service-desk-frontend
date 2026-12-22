import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axios from 'axios'
import { API_URL } from '@/utils/apiConfig'
import { authorized } from '@/utils/sessionManager'
import { getApiError } from '@/utils/errorHandler'

export const fetchDepartments = createAsyncThunk(
  'department/fetchDepartments',
  async (_, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/admin/departments', options),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const saveDepartment = createAsyncThunk(
  'department/saveDepartment',
  async (body, { dispatch, signal, rejectWithValue }) => {
    try {
      await authorized(
        (options) => axios.post(API_URL + '/admin/departments', body, options),
        dispatch,
        { signal },
      )
      return null
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
  { condition: (_, { getState }) => !getState().department.save.loading },
)

const departmentSlice = createSlice({
  name: 'department',
  initialState: {
    revision: 0,
    list: { loading: false, error: null, requestId: null, data: null, key: null },
    save: { loading: false, error: null, requestId: null },
  },
  reducers: {
    clearErrors(state) {
      state.list.error = null
      state.save.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDepartments.pending, (state, action) => {
        const request = state.list
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        const request = state.list
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
        const request = state.list
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403 || request.error === 404) request.data = null
      })
      .addCase(saveDepartment.pending, (state, action) => {
        const request = state.save

        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(saveDepartment.fulfilled, (state, action) => {
        const request = state.save
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        state.revision++
      })
      .addCase(saveDepartment.rejected, (state, action) => {
        const request = state.save
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 409) state.revision++
      })
  },
})
export const { clearErrors } = departmentSlice.actions
export default departmentSlice.reducer
