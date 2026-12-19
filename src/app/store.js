import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
  isRejectedWithValue,
} from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import { authApi } from '@/features/auth/authApi'
import { baseApi } from '@/api/baseApi'
import session, {
  signedOut,
  expired,
  setToken,
  listenForChanges,
} from '@/features/auth/session'

const lifecycle = createListenerMiddleware()
lifecycle.startListening({
  matcher: isAnyOf(signedOut, expired),
  effect: (_, api) => {
    setToken(undefined)
    api.dispatch(baseApi.util.resetApiState())
  },
})
lifecycle.startListening({
  matcher: isRejectedWithValue,
  effect: (action, api) => {
    if (action.payload?.status === 403 && action.meta.arg?.endpointName !== 'me')
      api.dispatch(baseApi.util.invalidateTags(['Profile']))
  },
})
// Do not retain records from an earlier authorisation scope.
lifecycle.startListening({
  matcher: authApi.endpoints.me.matchFulfilled,
  effect: (action, api) => {
    const previous = authApi.endpoints.me.select()(api.getOriginalState()).data
    if (
      previous &&
      (previous.id !== action.payload.id || previous.role !== action.payload.role)
    ) {
      api.dispatch(baseApi.util.resetApiState())
    }
  },
})
export const store = configureStore({
  reducer: { session, [baseApi.reducerPath]: baseApi.reducer },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(lifecycle.middleware).concat(baseApi.middleware),
  // Mutation arguments include passwords. Never expose them in Redux DevTools.
  devTools: false,
})
setupListeners(store.dispatch)
listenForChanges(() => store.dispatch(signedOut()))
