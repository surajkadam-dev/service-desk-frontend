import process from 'node:process'
import { store } from '@/app/store'
import { authApi } from '@/features/auth/authApi'
import { signedOut } from '@/features/auth/session'
import { employeeRegistrationApi } from '@/features/organisation/employeeRegistrationApi'

// Keep bootstrap credentials in the isolated Vitest process. Never expose them through VITE_*.
export async function registerEmployees(employees) {
  if (
    process.env.DESK_ISOLATED_TEST !== 'true' ||
    import.meta.env.VITE_API_BASE_URL !== 'http://127.0.0.1:18080' ||
    !process.env.ADMIN_EMAIL ||
    !process.env.ADMIN_PASSWORD
  )
    throw new Error('An isolated test administrator is required.')
  const invoke = (endpoint, body) =>
    store.dispatch(endpoint.initiate(body, { track: false })).unwrap()
  const requests = []
  try {
    await invoke(authApi.endpoints.login, {
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    })
    for (const employee of employees) {
      const employeeId = 'IT-' + crypto.randomUUID()
      const { registrationCode } = await invoke(
        employeeRegistrationApi.endpoints.authoriseEmployee,
        { employeeId, email: employee.email },
      )
      requests.push({ ...employee, employeeId, registrationCode })
    }
  } finally {
    store.dispatch(signedOut())
  }
  const registered = []
  for (const body of requests) registered.push(await invoke(authApi.endpoints.register, body))
  return registered
}
