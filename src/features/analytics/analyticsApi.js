import { fetchAnalyticsOverview, fetchAnalyticsSeries } from '@/store/slices/analyticsSlice'
import { fetchDashboardStats } from '@/store/slices/dashboardSlice'
import { fetchProfile } from '@/store/slices/userSlice'

// Standalone callers may sign in without mounting the profile guard.
function stats() {
  return (dispatch, getState) => {
    const result = (async () => {
      if (!getState().user.user) await dispatch(fetchProfile()).unwrap()
      return dispatch(fetchDashboardStats()).unwrap()
    })()
    result.unwrap = () => result
    return result
  }
}
export const analyticsApi = {
  endpoints: {
    workSummary: { initiate: stats },
    stats: { initiate: stats },
    overview: { initiate: (filters) => fetchAnalyticsOverview(filters) },
    series: { initiate: (params) => fetchAnalyticsSeries(params) },
  },
}
