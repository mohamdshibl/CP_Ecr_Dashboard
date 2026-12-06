import { getApiErrorMessage, type ApiError } from '@/lib/api';

/**
 * The API answers 401 for both unknown credentials and inactive employees.
 * It does not yet expose a machine-readable code, so we recognise the inactive
 * case from the message and otherwise fall back to the credentials copy.
 */
const INACTIVE_ACCOUNT_PATTERN = /inactive|not active|deactivated|disabled|not activated|suspended/i;

export function getLoginErrorMessage(error: ApiError): string {
  return getApiErrorMessage(error, {
    unauthorized: INACTIVE_ACCOUNT_PATTERN.test(error.serverMessage ?? '')
      ? 'Your account is inactive. Please contact your administrator.'
      : 'Incorrect username or password.',
    forbidden: 'Your account does not have access to the dashboard. Please contact your administrator.',
    notFound: 'The sign-in service could not be found. Please contact support.',
    tooManyRequests: 'Too many sign-in attempts. Please wait a moment and try again.',
    fallback: 'Sign-in failed. Please try again.',
  });
}
