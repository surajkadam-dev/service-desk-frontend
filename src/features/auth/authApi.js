// Legacy callers can still dispatch the new thunks via the old endpoint names.
import {
  loginUser,
  registerUser,
  logoutUser,
  changeUserPassword,
  fetchProfile,
  restoreSession as restore,
} from '@/store/slices/userSlice'
import { fetchSessions, revokeSession } from '@/store/slices/sessionSlice'

export const restoreSession = (dispatch) => dispatch(restore())
function manual(action) {
  return {
    initiate: (arg) => (dispatch) => {
      const promise = dispatch(action(arg))
      promise.unwrap = () => promise
      return promise
    },
  }
}
export const authApi = {
  endpoints: {
    login: manual(loginUser),
    register: manual(registerUser),
    password: manual(changeUserPassword),
    logout: manual(logoutUser),
    me: { initiate: fetchProfile },
    sessions: { initiate: fetchSessions },
    revoke: { initiate: revokeSession },
  },
}
