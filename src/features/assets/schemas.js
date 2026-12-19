import { z } from 'zod'
import { optionalId, required } from '@/components/forms/validation'
export const TYPES = [
  'LAPTOP',
  'DESKTOP',
  'ROUTER',
  'SWITCH',
  'PRINTER',
  'SERVER',
  'MONITOR',
  'FIREWALL',
  'OTHER',
]
export const MOVES = {
  AVAILABLE: ['ASSIGN', 'MAINTENANCE', 'RETIRE'],
  ASSIGNED: ['TRANSFER', 'RETURN', 'MAINTENANCE'],
  UNDER_MAINTENANCE: ['MAINTENANCE', 'RETURN', 'RETIRE'],
  RETIRED: [],
}
const cost = z
  .string()
  .trim()
  .regex(
    /^(?:\d{1,12}(?:\.\d{1,2})?)?$/,
    'Enter a non-negative amount with up to 12 digits and 2 decimal places.',
  )
  .transform((value) => (value ? Number(value) : null))
const date = z.union([z.literal(''), z.iso.date()]).transform((value) => value || null)
const text = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null)
export const assetSchema = z
  .object({
    name: required(120),
    tag: required(64),
    type: z.enum(TYPES),
    serialNumber: text(120),
    manufacturer: text(100),
    model: text(100),
    location: text(150),
    cost,
    purchased: date,
    warranty: date,
    departmentId: optionalId,
  })
  .refine((row) => !row.purchased || !row.warranty || row.warranty >= row.purchased, {
    path: ['warranty'],
    message: 'Warranty cannot end before purchase.',
  })
export function movementSchema(action) {
  const fields = { note: text(1000), ticketId: optionalId }
  if (['ASSIGN', 'TRANSFER'].includes(action))
    fields.ownerId = z.coerce.number().int().positive('Select an owner.')
  if (action === 'MAINTENANCE')
    Object.assign(fields, {
      note: required(1000),
      engineerId: z.coerce.number().int().positive('Select an engineer.'),
      cost,
      maintenanceDate: date.refine(
        (value) => !value || value <= new Date().toISOString().slice(0, 10),
        'Choose today or an earlier date.',
      ),
    })
  return z.object(fields)
}
export function calendar(value) {
  return value ? value.slice(0, 10).split('-').reverse().join('/') : '—'
}
