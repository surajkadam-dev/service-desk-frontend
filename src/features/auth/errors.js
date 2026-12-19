export function errorMessage(error) {
  const messages = {
    400: 'Check the details you entered.',
    401: 'Check your email and password.',
    403: 'You do not have access to this action.',
    404: 'The requested record is unavailable.',
    409: 'An account already exists for this email.',
    429: 'Too many attempts. Please wait a minute before trying again.',
  }
  return messages[error?.status] ?? 'Unable to reach the service. Please try again.'
}
