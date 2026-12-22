export function apiRoot(value) {
  const url = new URL(value)
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !['/', '/api', '/api/'].includes(url.pathname)
  ) {
    throw new Error('VITE_API_BASE_URL must be an origin with an optional /api suffix.')
  }
  return url.origin + '/api/'
}

const origin =
  import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:8080' : '')

export const API_URL = apiRoot(origin).slice(0, -1)
if (import.meta.env.PROD && !API_URL.startsWith('https://')) {
  throw new Error('Production API requires HTTPS.')
}
export const REQUEST_TIMEOUT = 15000
