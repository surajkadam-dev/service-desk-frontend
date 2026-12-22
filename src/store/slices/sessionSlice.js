import axios from 'axios'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { API_URL } from '@/utils/apiConfig'
import { authorized, notifyTabs, signedOut } from '@/utils/sessionManager'
import { sessionId } from '@/utils/tokenManager'
import { getApiError } from '@/utils/errorHandler'

export const fetchSessions = createAsyncThunk(
  'sessions/fetch',
  async (_, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/auth/sessions', options),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue((await getApiError(error)).status)
    }
  },
  { condition: (_, { getState }) => !getState().sessions.loading },
)

export const revokeSession = createAsyncThunk(
  'sessions/revoke',
  async (id, { dispatch, signal, rejectWithValue }) => {
    try {
      await authorized(
        (options) =>
          axios.delete(API_URL + '/auth/sessions/' + encodeURIComponent(id), options),
        dispatch,
        { signal },
      )
      if (id === sessionId()) {
        notifyTabs()
        dispatch(signedOut())
      }
      return id
    } catch (error) {
      return rejectWithValue((await getApiError(error)).status)
    }
  },
  { condition: (_, { getState }) => !getState().sessions.revoking },
)

const sessionSlice = createSlice({
  name: 'sessions',
  initialState: { items: [], loading: false, error: null, requestId: null, revoking: null },
  reducers: {
    clearErrors: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSessions.pending, (state, action) => {
        state.loading = true
        state.error = null
        state.requestId = action.meta.requestId
      })
      .addCase(fetchSessions.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.loading = false
        state.requestId = null
        state.items = action.payload
      })
      .addCase(fetchSessions.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.loading = false
        state.requestId = null
        if (!action.meta.aborted) state.error = 'Unable to load sessions'
      })
      .addCase(revokeSession.pending, (state, action) => {
        state.revoking = action.meta.requestId
      })
      .addCase(revokeSession.fulfilled, (state, action) => {
        if (state.revoking !== action.meta.requestId) return
        state.revoking = null
        state.items = state.items.filter((row) => row.id !== action.payload)
        state.loading = false
        state.requestId = null
      })
      .addCase(revokeSession.rejected, (state, action) => {
        if (state.revoking === action.meta.requestId) state.revoking = null
      })
  },
})
export default sessionSlice.reducer
