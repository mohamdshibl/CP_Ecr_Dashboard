import type { ApiError } from '@/lib/api';

/**
 * The API answers 401 for both unknown credentials and inactive employees.
 * It does not yet expose a machine-readable code, so we recognise the inactive
 * case from the message and otherwise fall back to the credentials copy.
 */
const INACTIVE_ACCOUNT_PATTERN = /inactive|not active|deactivated|disabled|not activated|suspended/i;

export function getLoginErrorMessage(error: ApiError): string {
  switch (error.kind) {
    case 'network':
      return 'Unable to reach the server. Check your internet connection and try again.';
    case 'timeout':
      return 'The server is taking too long to respond. Please try again.';
    case 'cancelled':
      return 'The sign-in request was cancelled. Please try again.';
    case 'unknown':
      return 'We received an unexpected response from the server. Please try again or contact support.';
    case 'http':
      break;
  }

  const status = error.status ?? 0;
  if (status === 400 || status === 422) {
    return 'Please check the highlighted fields and try again.';
  }
  if (status === 401) {
    return INACTIVE_ACCOUNT_PATTERN.test(error.serverMessage ?? '')
      ? 'Your account is inactive. Please contact your administrator.'
      : 'Incorrect username or password.';
  }
  if (status === 403) {
    return 'Your account does not have access to the dashboard. Please contact your administrator.';
  }
  if (status === 404) {
    return 'The sign-in service could not be found. Please contact support.';
  }
  if (status === 429) {
    return 'Too many sign-in attempts. Please wait a moment and try again.';
  }
  if (status >= 500) {
    return 'Something went wrong on our side. Please try again in a few minutes.';
  }
  return 'Sign-in failed. Please try again.';
}
