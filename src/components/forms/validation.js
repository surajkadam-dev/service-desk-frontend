import { z } from 'zod'
export const required = (max) => z.string().trim().min(1, 'This field is required.').max(max)
export const optionalId = z.union([
  z.literal('').transform(() => null),
  z.coerce.number().int().positive(),
])
export const integer = (min, max) =>
  z
    .union([z.number(), z.string().min(1, 'Enter a number.')])
    .pipe(z.coerce.number().int().min(min).max(max))
