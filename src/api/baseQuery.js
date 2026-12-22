import axios from 'axios'
import { API_URL } from '@/utils/apiConfig'
import { getApiError } from '@/utils/errorHandler'
import { authorized } from '@/utils/sessionManager'
export { apiRoot } from '@/utils/apiConfig'

// Temporary bridge for business endpoints awaiting their slice migration.
export async function baseQuery(args, api) {
  const config = typeof args === 'string' ? { url: args } : args
  const { url, method = 'GET', body, params } = config
  try {
    const target = new URL(url, API_URL + '/')
    if (!target.href.startsWith(API_URL + '/') || target.username || target.password) {
      return { error: { status: 'CUSTOM_ERROR', error: 'Invalid API path.' } }
    }
    const response = await authorized(
      (options) =>
        axios({
          ...options,
          url: target.href,
          method,
          data: body,
          params,
          responseType: 'json',
          transitional: { silentJSONParsing: false },
        }),
      api.dispatch,
      { signal: api.signal, read: method === 'GET' },
    )

    return { data: response.data === '' ? null : response.data }
  } catch (error) {
    return { error: await getApiError(error) }
  }
}
