import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axios from 'axios'
import { API_URL } from '@/utils/apiConfig'
import { authorized } from '@/utils/sessionManager'
import { getApiError } from '@/utils/errorHandler'

export const fetchUnreadCount = createAsyncThunk(
  'notification/fetchUnreadCount',
  async (_, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/work/notifications/unread', options),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const fetchNotifications = createAsyncThunk(
  'notification/fetchNotifications',
  async (page, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) =>
          axios.get(API_URL + '/work/notifications', { ...options, params: { page } }),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const fetchNotificationPreview = createAsyncThunk(
  'notification/fetchNotificationPreview',
  async (_, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) =>
          axios.get(API_URL + '/work/notifications', { ...options, params: { page: 0 } }),
        dispatch,
        { signal, read: true },
      )
      return data.slice(0, 5)
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const markNotificationsRead = createAsyncThunk(
  'notification/markNotificationsRead',
  async (selection, { dispatch, signal, rejectWithValue }) => {
    // An omitted ID marks the entire inbox. Require an explicit all-selection.
    const all = selection?.all === true
    const notificationId = selection?.id
    if (
      all
        ? notificationId !== undefined
        : !Number.isSafeInteger(notificationId) || notificationId < 1
    )
      return rejectWithValue({ status: 400 })
    try {
      await authorized(
        (options) =>
          axios.patch(API_URL + '/work/notifications', null, {
            ...options,
            params: all ? {} : { notificationId },
          }),
        dispatch,
        { signal },
      )
      return null
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
  { condition: (_, { getState }) => !getState().notification.mark.loading },
)

const initialState = {
  revision: 0,
  unread: { loading: false, error: null, requestId: null, data: null, key: null },
  inbox: { loading: false, error: null, requestId: null, data: null, key: null },
  preview: { loading: false, error: null, requestId: null, data: null, key: null },
  mark: { loading: false, error: null, requestId: null },
}
const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    refreshNotifications(state) {
      state.revision++
    },
    resetNotifications: () => initialState,
    clearErrors(state) {
      state.unread.error = null
      state.inbox.error = null
      state.preview.error = null
      state.mark.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUnreadCount.pending, (state, action) => {
        const request = state.unread
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        const request = state.unread
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchUnreadCount.rejected, (state, action) => {
        const request = state.unread
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403) request.data = null
      })
      .addCase(fetchNotifications.pending, (state, action) => {
        const request = state.inbox
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        const request = state.inbox
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        const request = state.inbox
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403) request.data = null
      })
      .addCase(fetchNotificationPreview.pending, (state, action) => {
        const request = state.preview
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchNotificationPreview.fulfilled, (state, action) => {
        const request = state.preview
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchNotificationPreview.rejected, (state, action) => {
        const request = state.preview
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403) request.data = null
      })
      .addCase(markNotificationsRead.pending, (state, action) => {
        const request = state.mark

        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(markNotificationsRead.fulfilled, (state, action) => {
        const request = state.mark
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        state.revision++
      })
      .addCase(markNotificationsRead.rejected, (state, action) => {
        const request = state.mark
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 409) state.revision++
      })
  },
})
export const { clearErrors, refreshNotifications, resetNotifications } =
  notificationSlice.actions
export default notificationSlice.reducer
