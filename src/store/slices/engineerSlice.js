import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axios from 'axios'
import { API_URL } from '@/utils/apiConfig'
import { authorized } from '@/utils/sessionManager'
import { getApiError } from '@/utils/errorHandler'

export const fetchEngineers = createAsyncThunk(
  'engineer/fetchEngineers',
  async (params, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/users/engineers', { ...options, params }),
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

export const updateEngineer = createAsyncThunk(
  'engineer/updateEngineer',
  async (
    { id, skills, specialty, capacity, experience, available },
    { dispatch, signal, rejectWithValue },
  ) => {
    try {
      const { data } = await authorized(
        (options) =>
          axios.put(
            API_URL + '/admin/engineers/' + id,
            { skills, specialty, capacity, experience, available },
            options,
          ),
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

const engineerSlice = createSlice({
  name: 'engineer',
  initialState: {
    revision: 0,
    directory: { loading: false, error: null, requestId: null, data: null, key: null },
    profile: { loading: false, error: null, requestId: null },
  },
  reducers: {
    clearErrors(state) {
      state.directory.error = null
      state.profile.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEngineers.pending, (state, action) => {
        const request = state.directory
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchEngineers.fulfilled, (state, action) => {
        const request = state.directory
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchEngineers.rejected, (state, action) => {
        const request = state.directory
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403) request.data = null
      })
      .addCase(updateEngineer.pending, (state, action) => {
        const request = state.profile

        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(updateEngineer.fulfilled, (state, action) => {
        const request = state.profile
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        state.revision++
      })
      .addCase(updateEngineer.rejected, (state, action) => {
        const request = state.profile
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 409) state.revision++
      })
  },
})
export const { clearErrors } = engineerSlice.actions
export default engineerSlice.reducer
