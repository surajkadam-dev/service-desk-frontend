import {
  fetchEmployees,
  fetchStaff,
  changeRole,
  updateAccount,
} from '@/store/slices/employeeSlice'
import { fetchEngineers, updateEngineer } from '@/store/slices/engineerSlice'
import { fetchDepartments, saveDepartment } from '@/store/slices/departmentSlice'
import { fetchCatalogue, saveCode } from '@/store/slices/categorySlice'
import { updateAvailability } from '@/store/slices/dashboardSlice'
import { fetchProfile } from '@/store/slices/userSlice'

// Standalone integrations can sign in without mounting the protected route.
function availability(available) {
  return (dispatch, getState) => {
    const result = (async () => {
      if (!getState().user.user) await dispatch(fetchProfile()).unwrap()
      return dispatch(updateAvailability(available)).unwrap()
    })()
    result.unwrap = () => result
    return result
  }
}
export const organisationApi = {
  endpoints: {
    directory: {
      initiate: ({ engineers, page, sort, direction }) =>
        (engineers ? fetchEngineers : fetchEmployees)({ page, sort, direction, size: 20 }),
    },
    people: { initiate: (params) => fetchStaff(params) },
    role: { initiate: (body) => changeRole(body) },
    account: { initiate: (body) => updateAccount(body) },
    engineer: { initiate: (body) => updateEngineer(body) },
    availability: { initiate: availability },
    departments: { initiate: () => fetchDepartments() },
    saveDepartment: { initiate: (body) => saveDepartment(body) },
    catalogue: { initiate: (kind) => fetchCatalogue(kind) },
    saveCode: { initiate: (body) => saveCode(body) },
  },
}
