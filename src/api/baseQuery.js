import { fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import {
  accessToken,
  sessionId,
  setToken,
  expired,
  withCookieLock,
} from '@/features/auth/session'
export function apiRoot(value = 'http://localhost:8080') {
  const url = new URL(value)
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !['/', '/api', '/api/'].includes(url.pathname)
  )
    throw new Error('VITE_API_BASE_URL must be a backend origin with an optional /api suffix.')
  return url.origin + '/api/'
}
const request = fetchBaseQuery({
  baseUrl: apiRoot(import.meta.env.VITE_API_BASE_URL),
  credentials: 'include',
  timeout: 15000,
})
let pending
// A rotating cookie must only be consumed once, even when several calls fail together.
export function renew() {
  if (!pending) {
    const previous = accessToken()
    pending = withCookieLock(async () => {
      if (previous !== accessToken()) return false
      const result = await request(
        { url: 'auth/refresh', method: 'POST', headers: { 'X-Desk': 'refresh' } },
        { signal: new AbortController().signal, getState: () => ({}) },
      )
      const next = result.data?.accessToken
      if (
        !next ||
        previous !== accessToken() ||
        (previous && sessionId(previous) !== sessionId(next))
      )
        return false
      setToken(next)
      return true
    }).finally(() => {
      pending = undefined
    })
  }
  return pending
}
export async function baseQuery(args, api, options) {
  const config = typeof args === 'string' ? { url: args } : args
  if (['auth/login', 'auth/register'].includes(config.url))
    return request(config, api, options)
  const original = accessToken()
  if (!original) return { error: { status: 401 } }
  const send = () => {
    const headers = new Headers(config.headers)
    headers.set('Authorization', 'Bearer ' + accessToken())
    return request({ ...config, headers }, api, options)
  }
  let result = await send()
  if (result.error?.status === 401 && config.url !== 'auth/password') {
    if (original === accessToken() && !(await renew())) {
      if (original === accessToken()) api.dispatch(expired())
      return result
    }
    if (!accessToken() || sessionId(original) !== sessionId()) return result
    result = await send()
    if (result.error?.status === 401) api.dispatch(expired())
  }

  return result
}
