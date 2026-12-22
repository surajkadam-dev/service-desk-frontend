import axios from 'axios'
import { createAction } from '@reduxjs/toolkit'
import { API_URL, REQUEST_TIMEOUT } from './apiConfig'
import { accessToken, sessionId, setToken } from './tokenManager'

export const signedOut = createAction('user/signedOut')
export const expired = createAction('user/expired')
export const authenticated = createAction('user/authenticated')
export const scopeChanged = createAction('user/scopeChanged')

let scope = new AbortController()
export const currentScope = () => scope.signal
export function resetScope(keepToken = false) {
  const previous = scope
  scope = new AbortController()
  if (!keepToken) setToken(undefined)
  previous.abort()
}

const channel =
  typeof window.BroadcastChannel === 'function'
    ? new window.BroadcastChannel('desk-session')
    : null
export function notifyTabs() {
  channel?.postMessage('changed')
}
export function listenForChanges(listener) {
  channel?.addEventListener('message', listener)
}
export function withCookieLock(task) {
  return navigator.locks ? navigator.locks.request('desk-cookie', task) : task()
}

export const authOptions = {
  timeout: REQUEST_TIMEOUT,
  withCredentials: true,
  adapter: 'fetch',
}

let pending
export function renew() {
  const signal = currentScope()
  if (pending?.signal === signal) return pending.promise
  const previous = accessToken()
  const promise = withCookieLock(async () => {
    signal.throwIfAborted()
    if (previous !== accessToken()) return false
    try {
      const { data } = await axios.post(API_URL + '/auth/refresh', null, {
        ...authOptions,
        signal,
        headers: { 'X-Desk': 'refresh' },
      })
      const next = data?.accessToken
      if (
        signal.aborted ||
        previous !== accessToken() ||
        !next ||
        (previous && sessionId(previous) !== sessionId(next))
      )
        return false
      setToken(next)
      return true
    } catch (error) {
      if ([401, 403].includes(error.response?.status)) return false
      throw error
    }
  }).finally(() => {
    if (pending?.signal === signal) pending = undefined
  })
  pending = { signal, promise }
  return promise
}

// Only reads may be retried. Never repeat a password change or a revocation.
export async function authorized(
  send,
  dispatch,
  { signal, read = false, password = false } = {},
) {
  const owner = currentScope()
  const original = accessToken()
  const options = () => ({
    ...authOptions,
    signal: signal ? AbortSignal.any([owner, signal]) : owner,
    headers: { Authorization: 'Bearer ' + accessToken() },
  })
  if (!original) throw new axios.CanceledError()
  try {
    const response = await send(options())
    owner.throwIfAborted()
    return response
  } catch (error) {
    owner.throwIfAborted()
    if (error.response?.status !== 401 || password) throw error
    if (original === accessToken() && !(await renew())) {
      if (!owner.aborted && original === accessToken()) dispatch(expired())
      throw error
    }
    owner.throwIfAborted()
    signal?.throwIfAborted()
    if (!read || sessionId(original) !== sessionId()) throw error
    try {
      const response = await send(options())
      owner.throwIfAborted()
      return response
    } catch (retryError) {
      if (!owner.aborted && retryError.response?.status === 401) dispatch(expired())
      throw retryError
    }
  }
}
