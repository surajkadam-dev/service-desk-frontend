import { z } from 'zod'
import { STATUSES, PRIORITIES } from '@/features/tickets/workflow'
import { TYPES } from '@/features/assets/schemas'
const day = 86400000
export function dateRange(now = new Date()) {
  return {
    fromDate: new Date(now.getTime() - 29 * day).toISOString().slice(0, 10),
    toDate: now.toISOString().slice(0, 10),
  }
}
export const GROUPS = ['DAY', 'WEEK', 'MONTH']
export const FORMATS = ['PDF', 'XLSX', 'CSV']
export function scopeFor(type) {
  if (type === 'AUDIT_SECURITY') return 'audit'
  return type?.startsWith('ASSET_') ? 'assets' : 'tickets'
}
const date = z.iso
  .date({ error: 'Choose a valid date.' })
  .refine(
    (value) => value >= '1970-01-01' && value <= '2100-12-31',
    'Use dates from 1970 to 2100.',
  )
const optional = (schema) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional())
const id = optional(z.coerce.number().int().positive())
export function filterSchema(reportTypes) {
  return z
    .object({
      fromDate: date,
      toDate: date,
      departmentId: id,
      engineerId: id,
      assetType: optional(z.enum(TYPES)),
      status: optional(z.enum(STATUSES)),
      priority: optional(z.enum(PRIORITIES)),
      category: optional(z.string().regex(/^[A-Z][A-Z0-9_]{0,49}$/)),
      ...(reportTypes
        ? { reportType: z.enum(reportTypes), format: z.enum(FORMATS) }
        : { grouping: z.enum(GROUPS) }),
    })
    .refine((row) => row.fromDate <= row.toDate, {
      path: ['toDate'],
      message: 'End date must be on or after start date.',
    })
    .refine((row) => Date.parse(row.toDate) - Date.parse(row.fromDate) <= 365 * day, {
      path: ['toDate'],
      message: 'Select at most 366 days including both dates.',
    })
    .transform((values) => {
      const scope = scopeFor(values.reportType)
      const { fromDate, toDate, reportType, format, departmentId, assetType } = values
      if (scope === 'audit') return { reportType, format, fromDate, toDate }
      if (scope === 'assets')
        return { reportType, format, fromDate, toDate, departmentId, assetType }
      return values
    })
}
