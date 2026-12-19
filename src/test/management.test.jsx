import { it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { store } from '@/app/store'
import { authenticated, signedOut, setToken } from '@/features/auth/session'
import { movementSchema, MOVES, assetSchema } from '@/features/assets/schemas'
import AppRoutes from '@/routes/AppRoutes'
afterEach(() => {
  store.dispatch(signedOut())
  vi.unstubAllGlobals()
})
function open(path, role = 'ADMIN') {
  const requests = []
  const rows = {
    'auth/me': { id: 3, role, name: 'Test' },
    'admin/departments': [{ name: 'Operations', code: 'OPS', id: 5, active: true }],
    'admin/people': [{ id: 4, name: 'Sam', role: 'ENGINEER', department_id: 5, active: true }],
    'users/engineers': {
      items: [{ name: 'Sam', role: 'ENGINEER', id: 4 }],
      size: 20,
      total: 1,
    },
    users: { items: [{ name: 'Sam', role: 'ENGINEER', id: 4 }], size: 20, total: 1 },
    'admin/policies': [{ priority: 'HIGH', response_minutes: 60, resolution_minutes: 120 }],
    'work/catalogue': [{ code: 'SUPPORT', active: true }],
    'work/notifications/unread': 2,
    'work/notifications': [{ id: 8, action: 'COMMENT_ADDED', message: 'New note' }],
    'work/assets': [
      {
        id: 1,
        name: 'Laptop',
        tag: 'IT-1',
        asset_type: 'LAPTOP',
        status: 'AVAILABLE',
        department_id: 5,
      },
    ],
    'admin/audit': [{ id: 9, action: 'ROLE_CHANGE', detail: 'Role updated' }],
  }
  vi.stubGlobal('fetch', async (request) => {
    const url = new URL(request.url)
    const key = url.pathname.slice(5)
    requests.push({
      key,
      method: request.method,
      params: url.searchParams,
      body: request.body ? await request.json() : undefined,
    })
    return request.method === 'GET'
      ? Response.json(rows[key] ?? [])
      : new Response(null, { status: 204 })
  })
  setToken(crypto.randomUUID())
  store.dispatch(authenticated())
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </Provider>,
  )
  return requests
}
const click = async (text) =>
  fireEvent.click(await screen.findByRole('button', { name: text }, { timeout: 4000 }))
const mutation = (requests) => requests.find((row) => row.method !== 'GET')
it('blocks employee access to audit records', async () => {
  const requests = open('/audit', 'EMPLOYEE')
  expect(await screen.findByText('Access denied')).toBeVisible()
  expect(requests.some((row) => row.key === 'admin/audit')).toBe(false)
})
it('displays audit details', async () => {
  open('/audit')
  await click('Details')
  expect(await screen.findByText('Role updated')).toBeVisible()
})
it('does not expose movement or history to employees', async () => {
  const requests = open('/assets', 'EMPLOYEE')
  await click('Details')
  expect(screen.queryByText('Move')).toBeNull()
  expect(requests.some((row) => row.key.startsWith('admin/'))).toBe(false)
})
it('assigns the selected asset to a staff member', async () => {
  const requests = open('/assets')
  await click('Move')
  fireEvent.click(await screen.findByRole('radio'))
  await click('Confirm assign')
  await waitFor(() =>
    expect(mutation(requests)?.body).toEqual({
      action: 'ASSIGN',
      ownerId: 4,
      ticketId: null,
      note: null,
    }),
  )
})
it('preserves department when disabling access', async () => {
  const requests = open('/users')
  await click('Membership and access')
  await click('Account')
  fireEvent.click(await screen.findByLabelText('Account active'))
  await click('Confirm account changes')
  await waitFor(() =>
    expect(mutation(requests)?.body).toEqual({ departmentId: 5, active: false }),
  )
})
it('saves engineer settings with one active skill', async () => {
  const requests = open('/engineers')
  await click('Staff and engineer settings')
  await click('Configure')
  fireEvent.click(await screen.findByLabelText('SUPPORT'))
  await click('Save changes')
  await waitFor(() =>
    expect(mutation(requests)?.body).toMatchObject({
      skills: 'SUPPORT',
      capacity: 5,
      available: true,
    }),
  )
})
it('rejects a resolution target shorter than response', async () => {
  const requests = open('/sla')
  await click('Edit')
  fireEvent.change(await screen.findByLabelText('Resolution time in minutes'), {
    target: { value: '5' },
  })
  await click('Save changes')
  expect(await screen.findByText(/Resolution must allow/)).toBeVisible()
  expect(mutation(requests)).toBeUndefined()
})
it('marks one notification without clearing the entire inbox', async () => {
  const requests = open('/notifications', 'EMPLOYEE')
  await click('Mark as read')
  await waitFor(() => expect(mutation(requests)?.params.get('notificationId')).toBe('8'))
})
it('enforces maintenance, retirement and warranty rules', () => {
  expect(MOVES.RETIRED).toEqual([])
  expect(MOVES.ASSIGNED).not.toContain('RETIRE')
  expect(
    movementSchema('MAINTENANCE').safeParse({
      note: '',
      engineerId: '',
      cost: '',
      maintenanceDate: '',
      ticketId: '',
    }).success,
  ).toBe(false)
  const input = {
    tag: 'T',
    name: 'Test',
    type: 'SERVER',
    manufacturer: '',
    model: '',
    serialNumber: '',
    cost: '12.25',
    location: '',
    departmentId: '',
    purchased: '2025-01-01',
    warranty: '2026-01-01',
  }
  expect(assetSchema.parse(input).cost).toBe(12.25)
  expect(assetSchema.safeParse({ ...input, warranty: '2024-01-01' }).success).toBe(false)
  expect(assetSchema.safeParse({ ...input, cost: '12.345' }).success).toBe(false)
})
it('adds a department and validates the exact command', async () => {
  const requests = open('/departments')
  await click('Add department')
  fireEvent.change(await screen.findByLabelText('Department name'), {
    target: { value: 'Support' },
  })
  fireEvent.change(screen.getByLabelText('Code'), { target: { value: 'SUP' } })
  await click('Save changes')
  await waitFor(() =>
    expect(mutation(requests)?.body).toEqual({
      name: 'Support',
      code: 'SUP',
      active: true,
      description: '',
    }),
  )
})
it('rejects lowercase codes and submits the selected catalogue kind', async () => {
  const requests = open('/catalogue')
  await click('Technical skills')
  await click('Add code')
  const field = await screen.findByLabelText('Code')
  fireEvent.change(field, { target: { value: 'printer' } })
  await click('Add code')
  expect(await screen.findByText(/Start with a capital/)).toBeVisible()
  fireEvent.change(field, { target: { value: 'PRINTER' } })
  await click('Add code')
  await waitFor(() =>
    expect(mutation(requests)?.body).toEqual({ kind: 'SKILL', code: 'PRINTER', active: true }),
  )
})
it('requires a deliberate engineer availability selection', async () => {
  const requests = open('/dashboard', 'ENGINEER')
  await click('Set availability')
  await click('Save changes')
  expect(await screen.findByText('Choose your availability.')).toBeVisible()
  fireEvent.change(screen.getByLabelText(/Availability for new/), { target: { value: 'no' } })
  await click('Save changes')
  await waitFor(() => expect(mutation(requests)?.params.get('available')).toBe('false'))
})
it('sends a confirmed role update for the correct ID', async () => {
  const requests = open('/users')
  await click('Change role')
  fireEvent.change(await screen.findByLabelText('Role'), { target: { value: 'EMPLOYEE' } })
  await click('Confirm role change')
  await waitFor(() =>
    expect(mutation(requests)).toMatchObject({
      key: 'users/4/role',
      body: { role: 'EMPLOYEE' },
    }),
  )
})
it('keeps optional asset fields nullable', async () => {
  const requests = open('/assets')
  await click('Register asset')
  fireEvent.change(await screen.findByLabelText('Asset tag'), { target: { value: 'LT-7' } })
  fireEvent.change(screen.getByLabelText('Asset name'), { target: { value: 'Laptop' } })
  await click('Save changes')
  await waitFor(() =>
    expect(mutation(requests)?.body).toMatchObject({
      tag: 'LT-7',
      name: 'Laptop',
      departmentId: null,
      serialNumber: null,
      cost: null,
    }),
  )
})
it('clears cached privileged records when a verified role changes', async () => {
  const { authApi } = await import('@/features/auth/authApi')
  const { operationsApi } = await import('@/features/operations/operationsApi')
  store.dispatch(authenticated())
  setToken(crypto.randomUUID())
  let role = 'ADMIN'
  vi.stubGlobal('fetch', async (req) =>
    Response.json(req.url.endsWith('/me') ? { role, id: 3 } : [{ id: 1 }]),
  )
  const query = (endpoint) =>
    store
      .dispatch(endpoint.initiate(undefined, { forceRefetch: true, subscribe: false }))
      .unwrap()
  await query(authApi.endpoints.me)
  await query(operationsApi.endpoints.audit)
  expect(operationsApi.endpoints.audit.select()(store.getState()).data).toHaveLength(1)
  role = 'EMPLOYEE'
  await query(authApi.endpoints.me)
  expect(operationsApi.endpoints.audit.select()(store.getState()).data).toBeUndefined()
})
