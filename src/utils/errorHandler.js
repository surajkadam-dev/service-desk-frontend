// Never pass the Axios config, request body or authorization headers to Redux.
export async function getApiError(error) {
  const response = error.response
  if (!response) {
    if (error.code === 'ERR_CANCELED')
      return { status: 'CANCELLED', error: 'Request cancelled.' }
    if (['ECONNABORTED', 'ETIMEDOUT'].includes(error.code)) {
      return { status: 'TIMEOUT_ERROR', error: 'Request timed out.' }
    }
    return { status: 'FETCH_ERROR', error: 'Unable to reach the service.' }
  }

  let body = response.data
  if (body instanceof Blob) {
    try {
      body = JSON.parse(await body.text())
    } catch {
      body = null
    }
  }

  const data = {}
  if (typeof body?.code === 'string') data.code = body.code
  if (typeof body?.message === 'string' && response.status < 500) data.message = body.message
  if (body?.fieldErrors && typeof body.fieldErrors === 'object') {
    data.fieldErrors = Object.fromEntries(
      Object.entries(body.fieldErrors).filter(([, value]) => typeof value === 'string'),
    )
  }
  const reference = body?.correlationId || response.headers?.['x-correlation-id']
  if (typeof reference === 'string') data.correlationId = reference
  return { status: response.status, data }
}
