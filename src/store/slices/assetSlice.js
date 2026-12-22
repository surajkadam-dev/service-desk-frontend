import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axios from 'axios'
import { API_URL } from '@/utils/apiConfig'
import { authorized } from '@/utils/sessionManager'
import { getApiError } from '@/utils/errorHandler'

export const fetchAssets = createAsyncThunk(
  'asset/fetchAssets',
  async ({ page, q, status }, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) =>
          axios.get(API_URL + '/work/assets', { ...options, params: { page, q, status } }),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const fetchAssetHistory = createAsyncThunk(
  'asset/fetchAssetHistory',
  async (id, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/admin/assets/' + id + '/history', options),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const fetchAssetIncidents = createAsyncThunk(
  'asset/fetchAssetIncidents',
  async (id, { dispatch, signal, rejectWithValue }) => {
    try {
      const { data } = await authorized(
        (options) => axios.get(API_URL + '/admin/assets/' + id + '/incidents', options),
        dispatch,
        { signal, read: true },
      )
      return data
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
)

export const saveAsset = createAsyncThunk(
  'asset/saveAsset',
  async (body, { dispatch, signal, rejectWithValue }) => {
    try {
      await authorized(
        (options) => axios.post(API_URL + '/admin/assets', body, options),
        dispatch,
        { signal },
      )
      return null
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
  { condition: (_, { getState }) => !getState().asset.save.loading },
)

export const moveAsset = createAsyncThunk(
  'asset/moveAsset',
  async ({ id, ...body }, { dispatch, signal, rejectWithValue }) => {
    try {
      await authorized(
        (options) => axios.patch(API_URL + '/admin/assets/' + id, body, options),
        dispatch,
        { signal },
      )
      return null
    } catch (error) {
      return rejectWithValue(await getApiError(error))
    }
  },
  { condition: (_, { getState }) => !getState().asset.movement.loading },
)

const assetSlice = createSlice({
  name: 'asset',
  initialState: {
    revision: 0,
    list: { loading: false, error: null, requestId: null, data: null, key: null },
    history: { loading: false, error: null, requestId: null, data: null, key: null },
    incidents: { loading: false, error: null, requestId: null, data: null, key: null },
    save: { loading: false, error: null, requestId: null },
    movement: { loading: false, error: null, requestId: null },
  },
  reducers: {
    clearErrors(state) {
      state.list.error = null
      state.history.error = null
      state.incidents.error = null
      state.save.error = null
      state.movement.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssets.pending, (state, action) => {
        const request = state.list
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchAssets.fulfilled, (state, action) => {
        const request = state.list
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchAssets.rejected, (state, action) => {
        const request = state.list
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403 || request.error === 404) request.data = null
      })
      .addCase(fetchAssetHistory.pending, (state, action) => {
        const request = state.history
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchAssetHistory.fulfilled, (state, action) => {
        const request = state.history
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchAssetHistory.rejected, (state, action) => {
        const request = state.history
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403 || request.error === 404) request.data = null
      })
      .addCase(fetchAssetIncidents.pending, (state, action) => {
        const request = state.incidents
        const key = JSON.stringify(action.meta.arg)
        if (key !== request.key) request.data = null
        request.key = key
        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(fetchAssetIncidents.fulfilled, (state, action) => {
        const request = state.incidents
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        request.data = action.payload
      })
      .addCase(fetchAssetIncidents.rejected, (state, action) => {
        const request = state.incidents
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 403 || request.error === 404) request.data = null
      })
      .addCase(saveAsset.pending, (state, action) => {
        const request = state.save

        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(saveAsset.fulfilled, (state, action) => {
        const request = state.save
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        state.revision++
      })
      .addCase(saveAsset.rejected, (state, action) => {
        const request = state.save
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 409) state.revision++
      })
      .addCase(moveAsset.pending, (state, action) => {
        const request = state.movement

        request.loading = true
        request.error = null
        request.requestId = action.meta.requestId
      })
      .addCase(moveAsset.fulfilled, (state, action) => {
        const request = state.movement
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        state.revision++
      })
      .addCase(moveAsset.rejected, (state, action) => {
        const request = state.movement
        if (request.requestId !== action.meta.requestId) return
        request.loading = false
        request.requestId = null
        if (!action.meta.aborted) request.error = action.payload?.status ?? 'FETCH_ERROR'
        if (request.error === 409) state.revision++
      })
  },
})
export const { clearErrors } = assetSlice.actions
export default assetSlice.reducer
