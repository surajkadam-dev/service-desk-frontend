import { createSelector } from '@reduxjs/toolkit'
import { store as currentStore } from '@/store/store'

// Old imports expose the previous read-only state shape without a second cache.
const legacyState = createSelector(
  [(state) => state.user, (state) => state.operations, (state) => state.notification],
  (user, operations, notification) => {
    const queries = {}
    for (const [name, request] of Object.entries({ ...operations, ...notification })) {
      if (request.data != null || request.loading || request.error) queries[name] = request
    }
    return { session: user.status, deskApi: { queries } }
  },
)
const snapshot = createSelector([(state) => state, legacyState], (state, legacy) => ({
  ...state,
  ...legacy,
}))
export const store = { ...currentStore, getState: () => snapshot(currentStore.getState()) }
