import { it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { store } from '@/app/store'
import { authenticated, signedOut, setToken } from '@/features/auth/session'
import AppRoutes from '@/routes/AppRoutes'
import { permissions, transitionPayload } from '@/features/tickets/workflow'
import { ticketSchema } from '@/features/tickets/schemas'

const ticket = {
  id: 7,
  number: 'INC-7',
  title: 'Printer',
  description: 'Paper jam',
  priority: 'HIGH',
  category: 'OTHER',
  status: 'OPEN',
  createdBy: 1,
  assignedTo: null,
  assetId: null,
}
const employee = { id: 1, name: 'Employee', role: 'EMPLOYEE' }
const admin = { id: 2, name: 'Admin', role: 'ADMIN' }
const engineer = { id: 3, name: 'Engineer', role: 'ENGINEER' }
afterEach(() => {
  store.dispatch(signedOut())
  vi.unstubAllGlobals()
})
function visit(path, user = employee, record = ticket) {
  const requests = []
  vi.stubGlobal('fetch', async (req) => {
    const url = new URL(req.url)
    const body = req.body ? await req.json() : undefined
    requests.push({ url, body, method: req.method })
    if (url.pathname === '/api/auth/me') return Response.json(user)
    if (url.pathname === '/api/work/catalogue')
      return Response.json([
        { code: 'OTHER', active: true },
        { code: 'OLD', active: false },
      ])
    if (url.pathname.endsWith('/assets'))
      return Response.json([
        { id: 4, owner_id: 1, status: 'ASSIGNED', tag: 'OWN' },
        { id: 9, owner_id: 99, status: 'ASSIGNED', tag: 'FOREIGN' },
      ])
    if (url.pathname.endsWith('/history')) return Response.json([])
    if (url.pathname.endsWith('/recommendations'))
      return Response.json([
        {
          ...engineer,
          score: 45,
          remaining: 3,
          workload: 2,
          explanation: 'Capacity available',
        },
      ])
    if (url.pathname.endsWith('/me') || url.pathname.endsWith('/assigned'))
      return Response.json({ items: [record], total: 21 })
    return Response.json(record)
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
it('limits actions by both identity and state', () => {
  expect(permissions(ticket, employee)).toMatchObject({
    edit: true,
    cancel: true,
    internal: false,
    assign: false,
  })
  expect(permissions(ticket, admin)).toMatchObject({
    assign: true,
    edit: false,
    internal: true,
  })
  const active = { ...ticket, status: 'IN_PROGRESS', assignedTo: 3 }
  expect(permissions(active, engineer)).toMatchObject({
    hold: true,
    resolve: true,
    internal: true,
  })
  expect(permissions(active, { ...engineer, id: 4 })).toMatchObject({
    hold: false,
    resolve: false,
    internal: false,
  })
  expect(permissions({ ...ticket, status: 'RESOLVED' }, employee)).toMatchObject({
    close: true,
    reopen: true,
  })
  expect(transitionPayload('resume')).toEqual({
    command: 'action',
    body: { action: 'RESUME' },
  })
})
it('validates lengths and rejects blank descriptions', () => {
  expect(ticketSchema.safeParse({ ...ticket, title: 'x'.repeat(151) }).success).toBe(false)
  expect(ticketSchema.safeParse({ ...ticket, description: '   ' }).success).toBe(false)
})
it('limits scope, filters and sorts on the server', async () => {
  const requests = visit('/tickets?scope=all')
  expect(await screen.findByText('INC-7', {}, { timeout: 4000 })).toBeVisible()
  expect(requests.at(-1).url.pathname).toBe('/api/tickets/me')
  fireEvent.click(screen.getByText('Next'))
  await waitFor(() => expect(requests.at(-1).url.searchParams.get('page')).toBe('1'))
  fireEvent.click(await screen.findByText('Subject'))
  await waitFor(() => expect(requests.at(-1).url.searchParams.get('sort')).toBe('title'))
  expect(requests.at(-1).url.searchParams.get('page')).toBe('0')
  fireEvent.change(screen.getByLabelText('status'), { target: { value: 'OPEN' } })
  await waitFor(() => expect(requests.at(-1).url.searchParams.get('status')).toBe('OPEN'))
})
it('submits only the allowed ticket payload with an owned asset', async () => {
  const requests = visit('/tickets/new')
  fireEvent.change(await screen.findByLabelText('Subject'), { target: { value: 'Printer' } })
  fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Paper jam' } })
  fireEvent.click(screen.getByText('Link an asset (optional)'))
  fireEvent.click(await screen.findByText(/OWN ·/))
  expect(screen.queryByText(/FOREIGN/)).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Raise ticket' }))
  await waitFor(() =>
    expect(requests.find((r) => r.method === 'POST')?.body).toEqual({
      title: 'Printer',
      description: 'Paper jam',
      priority: 'MEDIUM',
      category: 'OTHER',
      assetId: 4,
    }),
  )
})
it('shows owner actions without an internal note option', async () => {
  visit('/tickets/7')
  expect(await screen.findByText('Edit ticket')).toBeVisible()
  expect(screen.queryByText(/Internal ·/)).toBeNull()
  expect(screen.queryByText('Assign engineer')).toBeNull()
})
it('assigns an engineer from ranked matches', async () => {
  const requests = visit('/tickets/7', admin)
  fireEvent.click(await screen.findByText('Assign engineer'))
  fireEvent.click(await screen.findByText('Capacity available'))
  fireEvent.click(screen.getByText('Confirm assignment'))
  await waitFor(() =>
    expect(requests.find((r) => r.url.pathname.endsWith('/assign'))?.body).toEqual({
      engineerId: 3,
    }),
  )
})
it('requires a resolution before completing work', async () => {
  const requests = visit('/tickets/7', engineer, {
    ...ticket,
    status: 'IN_PROGRESS',
    assignedTo: 3,
  })
  fireEvent.click(await screen.findByText('Resolve ticket'))
  const submit = screen.getAllByText('Resolve ticket').at(-1)
  fireEvent.click(submit)
  expect(await screen.findByText('Enter a value.')).toBeVisible()
  fireEvent.change(screen.getByLabelText('Resolution'), { target: { value: 'Fixed' } })
  fireEvent.click(submit)
  await waitFor(() =>
    expect(requests.find((r) => r.url.pathname.endsWith('/resolve'))?.body).toEqual({
      resolution: 'Fixed',
    }),
  )
})
