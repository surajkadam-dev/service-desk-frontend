import { it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { store } from '@/app/store'
import AppRoutes from '@/routes/AppRoutes'
import { register } from '@/features/auth/schemas'
import { authenticated, signedOut, setToken } from '@/features/auth/session'
import { baseQuery } from '@/api/baseQuery'
import { navigation } from '@/routes/navigation'

afterEach(() => {
  store.dispatch(signedOut())
  vi.unstubAllGlobals()
})
function visit(path) {
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </Provider>,
  )
}
it('redirects anonymous users and validates credentials', async () => {
  store.dispatch(signedOut())
  visit('/profile')
  fireEvent.click(await screen.findByRole('button', { name: 'Sign in' }))
  expect(await screen.findByText('Enter a valid email address.')).toBeVisible()
})
it('strips role and enforces UTF-8 length', () => {
  const input = {
    name: 'Test',
    employeeId: 'EMP-42',
    registrationCode: crypto.randomUUID(),
    email: 'test@example.org',
    role: 'ADMIN',
    password: crypto.randomUUID(),
  }
  input.confirmPassword = input.password
  expect(register.parse(input)).not.toHaveProperty('role')
  expect(
    register.safeParse({ ...input, password: 'अ'.repeat(25), confirmPassword: 'अ'.repeat(25) })
      .success,
  ).toBe(false)
})
it('does not expose role selection on registration', async () => {
  store.dispatch(signedOut())
  visit('/register')
  expect(await screen.findByLabelText('Full name')).toBeVisible()
  expect(screen.queryByRole('combobox')).toBeNull()
  expect(screen.queryByLabelText(/role/i)).toBeNull()
})
it.each(['EMPLOYEE', 'ADMIN', 'ENGINEER'])(
  'uses verified %s identity for navigation',
  async (role) => {
    vi.stubGlobal('fetch', async () => Response.json({ name: 'Test', role }))
    setToken(crypto.randomUUID())
    store.dispatch(authenticated())
    visit('/dashboard')
    expect(
      await screen.findByRole('heading', { name: navigation(role)[0].label }),
    ).toBeVisible()
  },
)
it('blocks unsupported roles', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ role: 'UNKNOWN' }))
  setToken(crypto.randomUUID())
  store.dispatch(authenticated())
  visit('/dashboard')
  expect(await screen.findByText('Access denied')).toBeVisible()
})
it('shares one refresh and retries once per rejected request', async () => {
  const original = crypto.randomUUID()
  setToken(original)
  let rotations = 0
  vi.stubGlobal('fetch', async (req) => {
    if (req.url.endsWith('/refresh')) {
      rotations++
      expect(req.headers.get('X-Desk')).toBe('refresh')
      expect(req.headers.has('Authorization')).toBe(false)
      return Response.json({ accessToken: crypto.randomUUID() })
    }
    return req.headers.get('Authorization') === 'Bearer ' + original
      ? new Response(null, { status: 401 })
      : Response.json([])
  })
  const api = { ...store, signal: new AbortController().signal }
  const results = await Promise.all([
    baseQuery('auth/sessions', api),
    baseQuery('auth/me', api),
  ])
  expect(rotations).toBe(1)
  expect(results.every((result) => !!result.data)).toBe(true)
})
it('ends an expired session without looping', async () => {
  setToken(crypto.randomUUID())
  const fetcher = vi.fn(async () => new Response(null, { status: 401 }))
  vi.stubGlobal('fetch', fetcher)
  await baseQuery('auth/me', { ...store, signal: new AbortController().signal })
  expect(fetcher).toHaveBeenCalledTimes(2)
  expect(store.getState().session).toBe('expired')
})
it('discards passwords and errors when switching forms', async () => {
  store.dispatch(signedOut())
  visit('/login')
  await screen.findByLabelText('Password')
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: crypto.randomUUID() },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  await screen.findByText('Enter a valid email address.')
  fireEvent.click(screen.getByText('Create an account'))
  await screen.findByLabelText('Full name')
  expect(screen.getByLabelText('Password')).toHaveValue('')
  expect(screen.queryByText('Enter a valid email address.')).toBeNull()
})
it('provides a recovery link for unknown routes', () => {
  store.dispatch(signedOut())
  visit('/missing')
  expect(screen.getByText('Return to workspace')).toHaveAttribute('href', '/')
})
