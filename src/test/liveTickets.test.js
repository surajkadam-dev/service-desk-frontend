import { registerEmployees } from './authorisedEmployee'
import { createElement } from 'react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { render, screen, fireEvent } from '@testing-library/react'
import AppRoutes from '@/routes/AppRoutes'
import process from 'node:process'
import { expect, it } from 'vitest'
import { store } from '@/app/store'
import { ticketApi } from '@/features/tickets/api/ticketApi'
import { authApi } from '@/features/auth/authApi'
import { signedOut, accessToken } from '@/features/auth/session'
import { transitionPayload } from '@/features/tickets/workflow'

const root = import.meta.env.VITE_API_BASE_URL
const enabled =
  root === 'http://127.0.0.1:18080' &&
  process.env.DESK_ISOLATED_TEST === 'true' &&
  process.env.ADMIN_PASSWORD
it.skipIf(!enabled)(
  'executes all ticket endpoints against disposable Spring',
  async () => {
    const request = (endpoint, args) =>
      store
        .dispatch(endpoint.initiate(args, { subscribe: false, forceRefetch: true }))
        .unwrap()
    const call = (name, args) => request(ticketApi.endpoints[name], args)
    const password = crypto.randomUUID()
    const [owner, first, second] = await registerEmployees(
      ['Creator', 'First', 'Second'].map((name) => ({
        name,
        email: crypto.randomUUID() + '@example.org',
        password,
      })),
    )
    async function login(person) {
      store.dispatch(signedOut())
      await request(
        authApi.endpoints.login,
        person
          ? { email: person.email, password }
          : { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD },
      )
    }
    await login(owner)
    expect((await call('categories')).some((item) => item.code === 'OTHER')).toBe(true)
    expect(await call('assetsForTicket', { q: '', page: 0 })).toEqual([])
    const input = {
      title: 'Test printer',
      description: 'Paper feed stopped',
      category: 'OTHER',
      priority: 'MEDIUM',
      assetId: null,
    }
    const view = render(
      createElement(
        Provider,
        { store },
        createElement(
          MemoryRouter,
          { initialEntries: ['/tickets/new'] },
          createElement(AppRoutes),
        ),
      ),
    )
    fireEvent.change(await screen.findByLabelText('Subject', {}, { timeout: 5000 }), {
      target: { value: input.title },
    })
    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: input.description },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Raise ticket' }))
    await screen.findByRole('heading', { name: input.title }, { timeout: 5000 })
    const number = screen.getByText(/^INC-\d+$/).textContent
    const id = Number(number.slice(4))
    await screen.findByText('Edit ticket')
    view.unmount()
    const action = (key, text) => call('transition', { id, ...transitionPayload(key, text) })
    const queue = (scope) =>
      call('tickets', {
        scope,
        params: { sort: 'updatedAt', direction: 'desc', page: 0, size: 20, q: number },
      })
    expect((await queue('mine')).items[0].id).toBe(id)
    expect(
      (await call('editTicket', { id, body: { ...input, priority: 'HIGH' } })).priority,
    ).toBe('HIGH')
    await expect(
      call('comment', { id, body: { internal: true, text: 'Forbidden' } }),
    ).rejects.toMatchObject({ status: 403 })
    await call('comment', { id, body: { internal: false, text: 'Public message' } })
    await login()
    for (const person of [first, second]) {
      const response = await fetch(root + '/api/users/' + person.id + '/role', {
        method: 'PATCH',
        headers: {
          Authorization: 'Bearer ' + accessToken(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: 'ENGINEER' }),
      })
      expect(response.status).toBe(200)
    }
    expect((await queue('all')).total).toBe(1)
    expect((await call('matches', id)).map((row) => row.id)).toContain(first.id)
    await call('transition', { id, command: 'assign', body: { engineerId: first.id } })
    await call('transition', { id, command: 'reassign', body: { engineerId: second.id } })
    await login(first)
    await expect(call('ticket', { id })).rejects.toMatchObject({ status: 403 })
    await login(second)
    expect((await queue('assigned')).total).toBe(1)
    expect((await action('start')).status).toBe('IN_PROGRESS')
    await call('comment', { id, body: { internal: true, text: 'Private note' } })
    expect(
      (await call('history', { id, page: 0 })).some(
        (event) => event.action === 'INTERNAL_NOTE',
      ),
    ).toBe(true)
    expect((await action('hold', 'Awaiting parts')).status).toBe('ON_HOLD')
    await action('resume')
    await action('resolve', 'Replaced roller')
    await login(owner)
    const history = await call('history', { id, page: 0 })
    expect(history.some((row) => row.note === 'Private note')).toBe(false)
    expect(history.some((row) => row.note === 'Public message')).toBe(true)
    expect((await action('reopen', 'Still jammed')).status).toBe('REOPENED')
    await login(second)
    await action('start')
    await action('resolve', 'Adjusted rollers')
    await login(owner)
    expect((await action('close')).status).toBe('CLOSED')
    expect((await call('ticket', { id })).resolution).toBe('Adjusted rollers')
    const duplicate = await call('createTicket', input)
    expect(
      (
        await call('transition', {
          id: duplicate.id,
          ...transitionPayload('cancel', 'Duplicate'),
        })
      ).status,
    ).toBe('CANCELLED')
    store.dispatch(signedOut())
  },
  60000,
)
