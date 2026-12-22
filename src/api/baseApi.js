import { resetOperations } from '@/store/slices/operationsSlice'
import { resetNotifications } from '@/store/slices/notificationSlice'

// Legacy reset entry point for consumers of the former query store.
export const baseApi = {
  reducerPath: 'deskApi',
  util: {
    resetApiState: () => (dispatch) => {
      dispatch(resetOperations())
      dispatch(resetNotifications())
    },
  },
}
