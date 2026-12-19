import { registerEmployees } from './authorisedEmployee'
import process from 'node:process'
import { it, expect, vi } from 'vitest'
import { store } from '@/app/store'
import { authApi, restoreSession } from '@/features/auth/authApi'
import { accessToken, setToken, sessionId } from '@/features/auth/session'

// Opt in only on the disposable loopback test instance. Node fetch needs a cookie jar.
it.skipIf(
  import.meta.env.VITE_API_BASE_URL !== 'http://127.0.0.1:18080' ||
    process.env.DESK_ISOLATED_TEST !== 'true' ||
    !process.env.ADMIN_PASSWORD,
)(
  'runs the account lifecycle against isolated Spring',
  async () => {
    const transport = globalThis.fetch
    let cookie = ''
    vi.stubGlobal('fetch', async (request) => {
      if (request.url.endsWith('/refresh') && cookie) request.headers.set('Cookie', cookie)
      request.headers.set('Origin', 'http://localhost:5173')
      const response = await transport(request)
      const issued = response.headers.get('set-cookie')
      if (issued) cookie = issued.split(';')[0]
      return response
    })
    const call = (endpoint, arg) =>
      store
        .dispatch(
          authApi.endpoints[endpoint].initiate(arg, { forceRefetch: true, subscribe: false }),
        )
        .unwrap()
    try {
      const email = crypto.randomUUID() + '@example.org'
      const password = crypto.randomUUID()
      const next = crypto.randomUUID()
      await registerEmployees([{ name: 'Integration Test', email, password }])
      await call('login', { email, password })
      expect((await call('me')).role).toBe('EMPLOYEE')
      const first = sessionId()
      expect(first).toBeTruthy()
      const before = cookie
      setToken(undefined)
      await restoreSession(store.dispatch)
      expect(Boolean(accessToken()) && before !== cookie).toBe(true)
      expect(sessionId()).toBe(first)
      await call('login', { email, password })
      expect((await call('sessions')).length).toBe(2)
      await call('revoke', first)
      expect((await call('sessions')).length).toBe(1)
      await call('password', { current: password, next })
      expect(accessToken()).toBeUndefined()
      await call('login', { email, password: next })
      await call('logout', false)
      await call('login', { email, password: next })
      await call('logout', true)
      expect(store.getState().session).toBe('anonymous')
      expect(store.getState().deskApi.queries).toEqual({})
    } finally {
      vi.unstubAllGlobals()
    }
  },
  30000,
)
