import axios from 'axios'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { API_URL } from '@/utils/apiConfig'
import { getApiError } from '@/utils/errorHandler'
import { setToken } from '@/utils/tokenManager'
import {
  authenticated,
  signedOut,
  expired,
  scopeChanged,
  currentScope,
  authOptions,
  authorized,
  withCookieLock,
  notifyTabs,
  renew,
} from '@/utils/sessionManager'

export const fetchProfile = createAsyncThunk(
  'user/fetchProfile',
  async (_, { dispatch, getState, signal, rejectWithValue }) => {
    try {
      const owner = currentScope()
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/auth/me', options),
        dispatch,
        { signal, read: true },
      )
      owner.throwIfAborted()
      signal.throwIfAborted()
      const { id, name, email, role, createdAt } = data
      const profile = { id, name, email, role, createdAt }
      const previous = getState().user.user
      if (previous && (previous.id !== id || previous.role !== role))
        dispatch(scopeChanged(profile))
      return profile
    } catch (error) {
      return rejectWithValue((await getApiError(error)).status)
    }
  },
  { condition: (_, { getState }) => !getState().user.loading },
)

const initialState = {
  user: null,
  status: 'restoring',
  loading: false,
  error: null,
  requestId: null,
}
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    restoreFailed: () => ({ ...initialState, status: 'offline' }),
    clearErrors: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(authenticated, () => ({ ...initialState, status: 'authenticated' }))
      .addCase(signedOut, () => ({ ...initialState, status: 'anonymous' }))
      .addCase(expired, () => ({ ...initialState, status: 'expired' }))
      .addCase(scopeChanged, (_, action) => ({
        ...initialState,
        status: 'authenticated',
        user: action.payload,
      }))
      .addCase(fetchProfile.pending, (state, action) => {
        state.loading = true
        state.error = null
        state.requestId = action.meta.requestId
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.loading = false
        state.requestId = null
        state.user = action.payload
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.loading = false
        state.requestId = null
        if (!action.meta.aborted) state.error = 'Unable to verify your account'
      })
  },
})
export const { restoreFailed, clearErrors } = userSlice.actions
export default userSlice.reducer

export const restoreSession = () => async (dispatch) => {
  const signal = currentScope()
  try {
    const restored = await renew()
    if (!signal.aborted) dispatch(restored ? authenticated() : signedOut())
  } catch {
    if (!signal.aborted) dispatch(restoreFailed())
  }
}

// Keep credentials in the function closure, outside generated action metadata.
export const loginUser =
  ({ email, password }) =>
  async (dispatch) => {
    const signal = currentScope()
    try {
      await withCookieLock(async () => {
        signal.throwIfAborted()
        const { data } = await axios.post(
          API_URL + '/auth/login',
          { email, password },
          { ...authOptions, signal },
        )
        signal.throwIfAborted()
        if (!data?.accessToken) throw new Error('Missing login grant')
        setToken(data.accessToken)
        dispatch(authenticated())
        notifyTabs()
      })
    } catch (error) {
      throw await getApiError(error)
    }
  }

export const registerUser =
  ({ name, employeeId, email, registrationCode, password }) =>
  async () => {
    const signal = currentScope()
    try {
      const { data } = await axios.post(
        API_URL + '/auth/register',
        { name, employeeId, email, registrationCode, password },
        { ...authOptions, signal },
      )
      signal.throwIfAborted()
      return data
    } catch (error) {
      throw await getApiError(error)
    }
  }

export const changeUserPassword =
  ({ current, next }) =>
  async (dispatch) => {
    try {
      await authorized(
        (options) => axios.post(API_URL + '/auth/password', { current, next }, options),
        dispatch,
        { password: true },
      )
      notifyTabs()
      dispatch(signedOut())
    } catch (error) {
      if (error.response?.status === 401) dispatch(fetchProfile())
      throw await getApiError(error)
    }
  }

export const logoutUser =
  (all = false) =>
  async (dispatch) => {
    try {
      await authorized(
        (options) =>
          axios.post(API_URL + '/auth/logout', null, { ...options, params: { all } }),
        dispatch,
      )
      notifyTabs()
      dispatch(signedOut())
    } catch (error) {
      throw await getApiError(error)
    }
  }
