import { z } from 'zod'
const email = z.string().trim().max(255).email('Enter a valid email address.')
const password = z
  .string()
  .min(1, 'Enter your password.')
  .refine((value) => Boolean(value.trim()), 'Enter your password.')
  .max(72)
  .refine(
    (value) => new TextEncoder().encode(value).length <= 72,
    'Use at most 72 UTF-8 bytes.',
  )
const newPassword = password.min(8, 'Use at least 8 characters.')
export const login = z.object({ email, password })
export const employeeIdentity = z.object({
  employeeId: z
    .string()
    .trim()
    .min(1, 'Enter your employee ID.')
    .max(64)
    .regex(
      /^[A-Za-z0-9][A-Za-z0-9._/-]*$/,
      'Start with a letter or digit and use only letters, digits, dots, hyphens, underscores or slashes.',
    )
    .toUpperCase(),
  email: email.toLowerCase(),
})
export const register = employeeIdentity
  .extend({
    name: z.string().trim().min(1, 'Enter your name.').max(100),
    registrationCode: z.string().trim().min(1, 'Enter the registration code.').max(128),
    password: newPassword,
    confirmPassword: z.string().min(1, 'Confirm your password.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  })
export const changePassword = z.object({ current: password, next: newPassword })
