import { issueRegistrationCode } from '@/store/slices/registrationCodeSlice'

// Keep the previous bootstrap caller compatible without dispatching the code.
export const employeeRegistrationApi = {
  endpoints: {
    authoriseEmployee: {
      initiate: (values) => (dispatch) => {
        const result = dispatch(issueRegistrationCode(values))
        result.unwrap = () => result
        return result
      },
    },
  },
}
