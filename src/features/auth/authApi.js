import { baseApi } from '@/api/baseApi'
import { renew } from '@/api/baseQuery'
import {
  authenticated,
  signedOut,
  setToken,
  notifyTabs,
  withCookieLock,
  sessionId,
} from './session'

export async function restoreSession(dispatch) {
  const ok = await renew().catch(() => false)
  dispatch(ok ? authenticated() : signedOut())
}
function endSession(dispatch) {
  notifyTabs()
  dispatch(signedOut())
}
async function finishSignOut(_, { dispatch, queryFulfilled }) {
  try {
    await queryFulfilled
    endSession(dispatch)
  } catch {
    /* Keep the session available for retry if the server did not confirm. */
  }
}
export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation({
      async queryFn(body, { dispatch }, _, send) {
        return withCookieLock(async () => {
          const result = await send({ url: 'auth/login', method: 'POST', body })
          if (result.error) return { error: result.error }
          setToken(result.data.accessToken)
          notifyTabs()
          dispatch(authenticated())
          return { data: null }
        })
      },
    }),
    register: build.mutation({
      query: ({ name, employeeId, email, registrationCode, password }) => ({
        url: 'auth/register',
        method: 'POST',
        body: { name, employeeId, email, registrationCode, password },
      }),
      invalidatesTags: (_, error) => (error ? [] : ['Registrations', 'People']),
    }),
    me: build.query({ query: () => 'auth/me', providesTags: ['Profile'] }),
    sessions: build.query({ query: () => 'auth/sessions', providesTags: ['Session'] }),
    revoke: build.mutation({
      query: (id) => ({ url: 'auth/sessions/' + encodeURIComponent(id), method: 'DELETE' }),
      invalidatesTags: ['Session'],
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled
          if (id === sessionId()) endSession(dispatch)
        } catch {
          /* The dialog presents the failure. */
        }
      },
    }),
    logout: build.mutation({
      query: (all) => ({ url: 'auth/logout', method: 'POST', params: { all } }),
      onQueryStarted: finishSignOut,
    }),
    password: build.mutation({
      query: (body) => ({ url: 'auth/password', method: 'POST', body }),
      onQueryStarted: finishSignOut,
      // Wrong password and expired credentials both return 401. Verify identity without replaying the password.
      invalidatesTags: (_, error) => (error?.status === 401 ? ['Profile'] : []),
    }),
  }),
})
export const {
  useMeQuery,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  usePasswordMutation,
  useSessionsQuery,
  useRevokeMutation,
} = authApi
