import type { ApiError } from './api-error';

/** Per-screen wording for the statuses a screen cares about. */
export interface ApiErrorCopy {
  badRequest?: string;
  unauthorized?: string;
  forbidden?: string;
  notFound?: string;
  conflict?: string;
  tooManyRequests?: string;
  fallback?: string;
}

/**
 * Maps an ApiError to user-facing text. Server messages are never shown
 * verbatim: they are not guaranteed to be friendly or free of internals.
 */
export function getApiErrorMessage(error: ApiError, copy: ApiErrorCopy = {}): string {
  switch (error.kind) {
    case 'network':
      return 'Unable to reach the server. Check your internet connection and try again.';
    case 'timeout':
      return 'The server is taking too long to respond. Please try again.';
    case 'cancelled':
      return 'The request was cancelled. Please try again.';
    case 'unknown':
      return 'We received an unexpected response from the server. Please try again or contact support.';
    case 'http':
      break;
  }

  const status = error.status ?? 0;
  if (status === 400 || status === 422) {
    return copy.badRequest ?? 'Please check the highlighted fields and try again.';
  }
  if (status === 401) {
    return copy.unauthorized ?? 'Your session has expired. Please sign in again.';
  }
  if (status === 403) {
    return copy.forbidden ?? 'You do not have permission to perform this action.';
  }
  if (status === 404) {
    return copy.notFound ?? 'The requested resource could not be found.';
  }
  if (status === 409) {
    return copy.conflict ?? 'This change conflicts with existing data.';
  }
  if (status === 429) {
    return copy.tooManyRequests ?? 'Too many requests. Please wait a moment and try again.';
  }
  if (status >= 500) {
    return 'Something went wrong on our side. Please try again in a few minutes.';
  }
  return copy.fallback ?? 'Something went wrong. Please try again.';
}
