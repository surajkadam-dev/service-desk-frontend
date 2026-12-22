let token
export const accessToken = () => token
export function setToken(value) {
  token = value
}

// Only compare session identities. Authorization comes from the server.
export function sessionId(value = token) {
  try {
    return JSON.parse(atob(value.split('.')[1].replaceAll('-', '+').replaceAll('_', '/'))).sid
  } catch {
    return undefined
  }
}
