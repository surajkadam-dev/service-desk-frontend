import {
  fetchPolicies,
  savePolicy,
  fetchEscalations,
  fetchAuditLogs,
} from '@/store/slices/operationsSlice'
import {
  fetchNotifications,
  fetchUnreadCount,
  markNotificationsRead,
} from '@/store/slices/notificationSlice'

// Adapter for callers that still use the previous endpoint names.
export const operationsApi = {
  endpoints: {
    policies: { initiate: () => fetchPolicies() },
    savePolicy: { initiate: (body) => savePolicy(body) },
    escalations: { initiate: (page) => fetchEscalations(page) },
    audit: {
      initiate: (params) => fetchAuditLogs(params),
      select: () => (state) => ({ data: state.operations.audit.data ?? undefined }),
    },
    notifications: { initiate: (page) => fetchNotifications(page) },
    unread: { initiate: () => fetchUnreadCount() },
    markRead: {
      initiate: (id) => markNotificationsRead(id === undefined ? { all: true } : { id }),
    },
  },
}
