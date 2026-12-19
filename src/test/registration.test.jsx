import { it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { store } from '@/app/store'
import { authenticated, signedOut, setToken } from '@/features/auth/session'
import AppRoutes from '@/routes/AppRoutes'

const path = '/api/admin/employee-registrations'
const identity = { employeeId: 'IT-0042', email: 'staff@example.org' }
const expiresAt = '2026-12-17T15:00:00Z'
const rows = ['PENDING', 'EXPIRED', 'REGISTERED', 'REVOKED'].map((status, index) => ({
  ...identity,
  id: index + 1,
  employeeId: 'IT-' + (index + 1),
  createdAt: '2026-12-16T15:00:00Z',
  expiresAt,
  status,
}))
function visit(route, role, invalid = false) {
  store.dispatch(signedOut())
  if (role) {
    setToken(crypto.randomUUID())
    store.dispatch(authenticated())
  }
  const requests = []
  const secret = crypto.randomUUID()
  vi.stubGlobal('fetch', async (request) => {
    const url = new URL(request.url)
    const body = request.body ? await request.json() : undefined
    const key = url.pathname
    requests.push({ key, params: url.searchParams, body, method: request.method })
    if (key === '/api/auth/me') return Response.json({ name: 'Test', role, id: 8 })
    if (key === '/api/auth/register')
      return invalid
        ? Response.json({ message: 'Invalid details' }, { status: 400 })
        : Response.json({ id: 3, role: 'EMPLOYEE' }, { status: 201 })
    if (key.endsWith('/unread')) return Response.json(0)
    if (request.method === 'GET')
      return Response.json({ items: key === path ? rows : [], page: 0, size: 20, total: 24 })
    if (key.endsWith('/revoke')) return new Response(null, { status: 204 })
    return Response.json({
      ...identity,
      id: 5,
      registrationCode: secret,
      expiresAt,
      status: 'PENDING',
    })
  })
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </Provider>,
  )
  return { requests, secret }
}
afterEach(() => {
  store.dispatch(signedOut())
  vi.unstubAllGlobals()
})
const click = async (name, scope = screen) =>
  fireEvent.click(await scope.findByRole('button', { name }, { timeout: 4000 }))
const fill = (name, value) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } })
async function fillRegistration() {
  await screen.findByLabelText('Full name')
  const password = crypto.randomUUID()
  const registrationCode = crypto.randomUUID()
  fill('Full name', 'Sam')
  fill('Employee ID', ' it-0042 ')
  fill('Official email address', 'STAFF@example.org')
  fill('Registration code', registrationCode)
  fill('Password', password)
  fill('Confirm password', password)
  return { name: 'Sam', ...identity, registrationCode, password }
}
it('sends only the five approved fields and returns to sign-in', async () => {
  const { requests } = visit('/register')
  const body = await fillRegistration()
  await click('Create account')
  await screen.findByRole('heading', { name: 'Sign in' })
  expect(requests.find((req) => req.key === '/api/auth/register').body).toEqual(body)
  expect(screen.getByLabelText('Password')).toHaveValue('')
  expect(JSON.stringify(store.getState())).not.toContain(body.registrationCode)
})
it('requires matching passwords, employee ID and registration code', async () => {
  const { requests } = visit('/register')
  await fillRegistration()
  fill('Confirm password', crypto.randomUUID())
  fill('Employee ID', '')
  fill('Registration code', '')
  await click('Create account')
  expect(await screen.findByText('Passwords do not match.')).toBeVisible()
  expect(screen.getByText('Enter your employee ID.')).toBeVisible()
  expect(screen.getByText('Enter the registration code.')).toBeVisible()
  expect(requests).toHaveLength(0)
})
it('normalises eligibility failures without revealing the rejected field', async () => {
  visit('/register', null, true)
  await fillRegistration()
  await click('Create account')
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Invalid or expired employee registration details',
  )
})
it('issues a code, copies it, and forgets it on close', async () => {
  const { requests, secret } = visit('/users', 'ADMIN')
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal(
    'navigator',
    Object.assign(Object.create(navigator), { clipboard: { writeText } }),
  )
  await click('Registration authorisations')
  await screen.findByText('IT-1')
  await click('Authorise employee')
  fill('Employee ID', 'it-0042')
  fill('Official email address', identity.email)
  await click('Authorise employee', within(screen.getByRole('dialog')))
  expect(await screen.findByLabelText('Registration code')).toHaveValue(secret)
  expect(requests.find((req) => req.method === 'POST').body).toEqual(identity)
  expect(screen.getByText(/IST/, { selector: 'time' })).toHaveAttribute('dateTime', expiresAt)
  expect(JSON.stringify(store.getState())).not.toContain(secret)
  await click('Copy registration code')
  expect(writeText).toHaveBeenCalledWith(secret)
  await click('Done')
  expect(screen.queryByDisplayValue(secret)).toBeNull()
  expect(JSON.stringify(store.getState())).not.toContain(secret)
  await waitFor(() =>
    expect(
      requests.filter((req) => req.key === path && req.method === 'GET').length,
    ).toBeGreaterThan(1),
  )
})
it('confirms unused code changes and hides actions on terminal rows', async () => {
  const { requests, secret } = visit('/users', 'ADMIN')
  await click('Registration authorisations')
  await screen.findByText('IT-4')
  const row = (id) => within(screen.getByText('IT-' + id).closest('tr'))
  for (const id of [3, 4]) expect(row(id).queryByRole('button')).toBeNull()
  await click('Generate new code', row(2))
  expect(requests.some((req) => req.method === 'POST')).toBe(false)
  await click('Replace code')
  expect(await screen.findByLabelText('Registration code')).toHaveValue(secret)
  expect(
    requests.some((req) => req.key === path + '/2/regenerate' && req.method === 'POST'),
  ).toBe(true)
  await click('Done')
  await click('Revoke', row(1))
  expect(requests.some((req) => req.method === 'PATCH')).toBe(false)
  await click('Confirm revocation')
  await waitFor(() =>
    expect(
      requests.some((req) => req.key === path + '/1/revoke' && req.method === 'PATCH'),
    ).toBe(true),
  )
})
it('requests filtered and paginated records from the server', async () => {
  const { requests } = visit('/users', 'ADMIN')
  await click('Registration authorisations')
  await screen.findByText('IT-1')
  fill('Registration status', 'EXPIRED')
  await waitFor(() => expect(requests.at(-1).params.get('status')).toBe('EXPIRED'))
  await click('Next')
  await waitFor(() => expect(requests.at(-1).params.get('page')).toBe('1'))
})
it.each(['EMPLOYEE', 'ENGINEER'])('denies management to %s', async (role) => {
  const { requests } = visit('/users', role)
  expect(await screen.findByText('Access denied')).toBeVisible()
  expect(requests.some((req) => req.key === path)).toBe(false)
})
it('keeps the shared engineer directory free of onboarding controls', async () => {
  visit('/engineers', 'ADMIN')
  await screen.findByRole('heading', { name: 'Engineers' })
  expect(screen.queryByText('Authorise employee')).toBeNull()
})
it('clears an issued code on Escape and handles a blocked clipboard', async () => {
  const { secret } = visit('/users', 'ADMIN')
  vi.stubGlobal(
    'navigator',
    Object.assign(Object.create(navigator), {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error('Denied')) },
    }),
  )
  await click('Registration authorisations')
  await screen.findByText('IT-1')
  await click('Generate new code', within(screen.getByText('IT-1').closest('tr')))
  await click('Replace code')
  await click('Copy registration code')
  expect(await screen.findByText(/Clipboard unavailable/)).toBeVisible()
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(screen.queryByDisplayValue(secret)).toBeNull()
  expect(JSON.stringify(store.getState())).not.toContain(secret)
})
