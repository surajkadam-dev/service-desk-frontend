import { createSlice } from '@reduxjs/toolkit'

// Only lifecycle state goes into Redux. Credentials stay in this tab's memory.
const session = createSlice({
  name: 'session',
  initialState: 'restoring',
  reducers: {
    authenticated: () => 'authenticated',
    signedOut: () => 'anonymous',
    expired: () => 'expired',
  },
})
export const { authenticated, signedOut, expired } = session.actions
export default session.reducer

let token
export const accessToken = () => token
export function setToken(value) {
  token = value
}

// Only used to detect a different session after cookie rotation. Permissions come from /me.
export function sessionId(value = token) {
  try {
    return JSON.parse(atob(value.split('.')[1].replaceAll('-', '+').replaceAll('_', '/'))).sid
  } catch {
    return undefined
  }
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
