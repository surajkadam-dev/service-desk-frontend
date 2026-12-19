import { z } from 'zod'
import { PRIORITIES } from './workflow'
export function requiredText(max) {
  return z
    .string()
    .trim()
    .min(1, 'Enter a value.')
    .max(max, 'Use at most ' + max + ' characters.')
}
export const ticketSchema = z.object({
  title: requiredText(150),
  description: requiredText(4000),
  priority: z.enum(PRIORITIES),
  category: requiredText(50),
  assetId: z.number().int().positive().nullable(),
})
