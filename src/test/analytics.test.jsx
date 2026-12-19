import { it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import { store } from '@/app/store'
import { authenticated, signedOut, setToken } from '@/features/auth/session'
import { dateRange, filterSchema } from '@/features/analytics/filters'
import { overviewItems, resolutionPoints } from '@/features/analytics/format'
import { filename, readDownload } from '@/features/reports/download'
import AppRoutes from '@/routes/AppRoutes'

afterEach(() => {
  store.dispatch(signedOut())
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})
const types = ['TICKET_SUMMARY', 'ASSET_INVENTORY', 'AUDIT_SECURITY']
const input = {
  ...dateRange(),
  reportType: types[0],
  format: 'CSV',
  departmentId: '3',
  engineerId: '9',
  category: 'OTHER',
  assetType: 'PRINTER',
}
it('preserves the inclusive UTC range and rejects periods beyond 366 days', () => {
  expect(dateRange(new Date('2026-01-20T01:00:00Z'))).toEqual({
    fromDate: '2025-12-22',
    toDate: '2026-01-20',
  })
  const schema = filterSchema()
  const year = { fromDate: '2024-01-01', toDate: '2024-12-31', grouping: 'MONTH' }
  expect(schema.safeParse(year).success).toBe(true)
  expect(schema.safeParse({ ...year, toDate: '2025-01-01' }).success).toBe(false)
  expect(schema.safeParse({ ...year, toDate: '2023-12-31' }).success).toBe(false)
})
it('removes incompatible filters and sends numeric identifiers', () => {
  const schema = filterSchema(types)
  expect(schema.parse(input).engineerId).toBe(9)
  const asset = schema.parse({ ...input, reportType: types[1] })
  expect(asset).toMatchObject({ assetType: 'PRINTER', departmentId: 3 })
  expect(asset).not.toHaveProperty('engineerId')
  expect(schema.parse({ ...input, reportType: types[2] })).toEqual({
    ...dateRange(),
    reportType: types[2],
    format: 'CSV',
  })
})
it('distinguishes zero compliance from a missing denominator', () => {
  expect(overviewItems({ measured: 0, slaCompliance: 0 })['SLA compliance']).toBe('—')
  expect(overviewItems({ measured: 10, slaCompliance: 0 })['SLA compliance']).toBe('0%')
})
it('sanitises paths, reserved names and extensions', () => {
  expect(filename('attachment; filename="../../test.exe"', 'PDF')).toBe('test.pdf')
  expect(filename('attachment; filename=CON.csv', 'CSV')).toBe('ServiceDesk.csv')
  expect(filename(null, 'XLSX')).toBe('ServiceDesk.xlsx')
})
it('rejects unexpected MIME and handles API failures without a download', async () => {
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click')
  expect(await readDownload(Response.json({}), 'PDF')).toBeNull()
  expect(await readDownload(Response.json({ status: 400 }, { status: 400 }), 'CSV')).toEqual({
    status: 400,
  })
  expect(click).not.toHaveBeenCalled()
})
it('removes the temporary anchor and releases its object URL', async () => {
  vi.useFakeTimers()
  const revoke = vi.fn()
  vi.stubGlobal(
    'URL',
    class extends URL {
      static createObjectURL() {
        return 'blob:test'
      }
      static revokeObjectURL = revoke
    },
  )
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  await readDownload(
    new Response('value', { headers: { 'Content-Type': 'text/csv;charset=UTF-8' } }),
    'CSV',
  )
  expect(click).toHaveBeenCalledOnce()
  expect(document.querySelector('a[download]')).toBeNull()
  vi.runAllTimers()
  expect(revoke).toHaveBeenCalledWith('blob:test')
})

function visit(path, role = 'ADMIN') {
  const requests = []
  const responses = {
    'auth/me': { role, id: 3, name: 'Tester', email: 'staff@example.org' },
    'work/summary': { total: 29, responded: 23, resolved: 15 },
    'work/notifications/unread': 0,
    'tickets/me': { items: [] },
    'tickets/assigned': { items: [] },
    'analytics/overview': {
      metrics: { total: 4, completed: 1, resolutionRate: 25, measured: 0 },
      trends: [],
      priority: [],
    },
    'analytics/priority-distribution': [{ label: 'HIGH', amount: 3 }],
    'reports/types': types,
    'reports/preview': [{ label: 'OPEN', amount: 45 }],
    'users/engineers': { items: [], total: 0 },
  }
  vi.stubGlobal('fetch', async (req) => {
    const url = new URL(req.url)
    const key = url.pathname.slice(5)
    requests.push({
      key,
      body: req.body ? await req.json() : undefined,
      params: url.searchParams,
    })
    return Response.json(responses[key] ?? [])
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
it.each([
  ['ENGINEER', 'tickets/assigned'],
  ['EMPLOYEE', 'tickets/me'],
])('keeps the %s dashboard personal', async (role, queue) => {
  const requests = visit('/dashboard', role)
  expect(await screen.findByText('29', {}, { timeout: 5000 })).toBeVisible()
  await waitFor(() => expect(requests.some((row) => row.key === queue)).toBe(true))
  expect(requests.some((row) => row.key.startsWith('analytics/'))).toBe(false)
})
it.each(['/analytics', '/reports'])('blocks employee access to %s', async (path) => {
  const requests = visit(path, 'EMPLOYEE')
  expect(await screen.findByText('Access denied')).toBeVisible()
  expect(requests.some((row) => row.key.startsWith(path.slice(1)))).toBe(false)
})
it('loads a selected series with applied filters and a table alternative', async () => {
  const requests = visit('/analytics')
  expect(await screen.findByText('25%', {}, { timeout: 5000 })).toBeVisible()
  fireEvent.change(screen.getByLabelText('Priority'), { target: { value: 'HIGH' } })
  fireEvent.click(screen.getByText('Apply filters'))
  await waitFor(() =>
    expect(
      requests.some(
        (row) => row.key === 'analytics/overview' && row.params.get('priority') === 'HIGH',
      ),
    ).toBe(true),
  )
  fireEvent.change(await screen.findByLabelText('Breakdown'), {
    target: { value: 'priority-distribution' },
  })
  fireEvent.click(await screen.findByText('View data table'))
  expect(screen.getByRole('table', { name: 'Priority' })).toBeVisible()
})
it('previews an audit report and uses the same body for download', async () => {
  const requests = visit('/reports')
  fireEvent.click(await screen.findByText('Configure report', {}, { timeout: 5000 }))
  fireEvent.change(await screen.findByLabelText('Report type'), {
    target: { value: 'AUDIT_SECURITY' },
  })
  expect(screen.queryByLabelText('Department')).toBeNull()
  fireEvent.click(screen.getByText('Preview report'))
  fireEvent.click(await screen.findByText('Download PDF'))
  await waitFor(() =>
    expect(requests.find((row) => row.key === 'reports/download')?.body).toEqual({
      ...dateRange(),
      reportType: 'AUDIT_SECURITY',
      format: 'PDF',
    }),
  )
  expect(await screen.findByRole('alert')).toHaveTextContent('file format')
})

it('keeps genuine zero-minute resolutions and gaps for unmeasured periods', () => {
  const rows = [
    { label: '2026-01-01', minutes: 0 },
    { label: '2026-01-02', minutes: 0 },
  ]
  const values = resolutionPoints(rows, [
    { label: rows[0].label, resolved: 0 },
    { label: rows[1].label, resolved: 1 },
  ])
  expect(values.map((row) => row.minutes)).toEqual([null, 0])
})
