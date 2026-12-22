import {
  combineReducers,
  configureStore,
  isAnyOf,
  isRejectedWithValue,
} from '@reduxjs/toolkit'
import user, { fetchProfile } from './slices/userSlice'
import sessions from './slices/sessionSlice'
import dashboard from './slices/dashboardSlice'
import ticket, {
  createTicket,
  updateTicket,
  transitionTicket,
  addComment,
} from './slices/ticketSlice'
import employee, { changeRole, updateAccount } from './slices/employeeSlice'
import engineer from './slices/engineerSlice'
import registrationCode, { codeDenied } from './slices/registrationCodeSlice'
import department from './slices/departmentSlice'
import category from './slices/categorySlice'
import asset, { moveAsset } from './slices/assetSlice'
import analytics from './slices/analyticsSlice'
import report from './slices/reportSlice'
import notification, { refreshNotifications } from './slices/notificationSlice'
import operations from './slices/operationsSlice'
import {
  authenticated,
  signedOut,
  expired,
  scopeChanged,
  resetScope,
  listenForChanges,
} from '@/utils/sessionManager'

const appReducer = combineReducers({
  user,
  sessions,
  dashboard,
  ticket,
  employee,
  engineer,
  registrationCode,
  department,
  category,
  asset,
  analytics,
  report,
  notification,
  operations,
})

const changesScope = isAnyOf(authenticated, signedOut, expired, scopeChanged)
const changesInbox = isAnyOf(
  createTicket.fulfilled,
  updateTicket.fulfilled,
  transitionTicket.fulfilled,
  addComment.fulfilled,
  moveAsset.fulfilled,
)
const changesAccess = isAnyOf(changeRole.fulfilled, updateAccount.fulfilled, codeDenied)

function rootReducer(state, action) {
  return appReducer(changesScope(action) ? undefined : state, action)
}

const lifecycle =
  ({ dispatch, getState }) =>
  (next) =>
  (action) => {
    if (changesScope(action)) {
      resetScope(authenticated.match(action) || scopeChanged.match(action))
    }
    const result = next(action)
    if (getState().user.status !== 'authenticated') return result
    if (changesInbox(action)) dispatch(refreshNotifications())
    const forbidden = isRejectedWithValue(action) && action.payload?.status === 403
    if (changesAccess(action) || forbidden) dispatch(fetchProfile())
    return result
  }

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(lifecycle),
  devTools: false,
})
listenForChanges(() => store.dispatch(signedOut()))
