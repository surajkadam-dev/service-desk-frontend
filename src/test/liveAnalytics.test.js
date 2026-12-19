import { registerEmployees } from './authorisedEmployee'
import process from 'node:process'
import { it, expect, vi } from 'vitest'
import { store } from '@/app/store'
import { authApi } from '@/features/auth/authApi'
import { analyticsApi } from '@/features/analytics/analyticsApi'
import { reportApi } from '@/features/reports/reportApi'
import { charts } from '@/features/analytics/charts'
import { dateRange, FORMATS } from '@/features/analytics/filters'
import { signedOut } from '@/features/auth/session'
import { ticketApi } from '@/features/tickets/api/ticketApi'

const enabled =
  process.env.DESK_ISOLATED_TEST === 'true' &&
  process.env.ADMIN_PASSWORD &&
  import.meta.env.VITE_API_BASE_URL === 'http://127.0.0.1:18080'
function call(endpoint, args) {
  return store
    .dispatch(endpoint.initiate(args, { forceRefetch: true, subscribe: false }))
    .unwrap()
}
const analytics = analyticsApi.endpoints
const reports = reportApi.endpoints

it.skipIf(!enabled)(
  'checks all analytics series, previews, exports and report activity against Spring',
  async () => {
    const account = {
      email: crypto.randomUUID() + '@example.org',
      password: crypto.randomUUID(),
    }
    await registerEmployees([{ ...account, name: 'Analytics tester' }])
    await call(authApi.endpoints.login, account)
    await call(ticketApi.endpoints.createTicket, {
      title: 'Analytics test',
      description: 'Verify export',
      priority: 'HIGH',
      category: 'OTHER',
    })
    expect((await call(analytics.workSummary)).total).toBe(1)
    await expect(call(reports.reportTypes)).rejects.toMatchObject({ status: 403 })
    store.dispatch(signedOut())
    await call(authApi.endpoints.login, {
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    })
    expect((await call(analytics.stats)).open).toBeGreaterThan(0)
    const range = dateRange()
    const filters = { ...range, grouping: 'WEEK' }
    const overview = await call(analytics.overview, filters)
    expect(overview.metrics.total).toBeGreaterThan(0)
    for (const name of Object.keys(charts)) {
      const rows = await call(analytics.series, { name, filters })
      expect(Array.isArray(rows), name).toBe(true)
      for (const row of rows) {
        expect(row).toHaveProperty('label')
        for (const key of Object.keys(charts[name].values ?? { amount: true }))
          expect(row, name).toHaveProperty(key)
      }
    }
    const types = await call(reports.reportTypes)
    expect(types).toHaveLength(11)
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    let file
    vi.stubGlobal(
      'URL',
      class extends URL {
        static createObjectURL(blob) {
          file = blob
          return 'blob:isolated'
        }
        static revokeObjectURL() {}
      },
    )
    try {
      for (const reportType of types) {
        const preview = await call(reports.previewReport, {
          ...range,
          reportType,
          format: 'PDF',
        })
        expect(preview.length).toBeLessThanOrEqual(25)
        for (const format of FORMATS) {
          const result = await call(reports.downloadReport, { ...range, reportType, format })
          expect(result.name).toBe(reportType + '.' + format.toLowerCase())
          expect(result.size).toBeGreaterThan(0)
          const bytes = new Uint8Array(await file.arrayBuffer())
          if (format === 'PDF') expect(String.fromCharCode(...bytes.slice(0, 4))).toBe('%PDF')
          if (format === 'XLSX') expect(String.fromCharCode(...bytes.slice(0, 2))).toBe('PK')
          if (format === 'CSV')
            expect(new TextDecoder().decode(bytes).trim().length).toBeGreaterThan(0)
        }
      }
      expect(click).toHaveBeenCalledTimes(33)
      const events = await call(reports.reportHistory, 0)
      expect(events.some((event) => event.action === 'REPORT_DOWNLOAD')).toBe(true)
      expect(events.some((event) => event.action === 'REPORT_PREVIEW')).toBe(true)
    } finally {
      click.mockRestore()
      vi.unstubAllGlobals()
      store.dispatch(signedOut())
    }
  },
  90000,
)
