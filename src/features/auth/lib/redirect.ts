import { HOME_PATH, ROUTES } from '@/config/routes';

export const DEFAULT_AUTHENTICATED_PATH = HOME_PATH;
export const LOGIN_PATH = ROUTES.login;

export interface LoginLocationState {
  from?: string;
}

/** Returns a safe in-app path to continue to after sign-in. */
export function getPostLoginPath(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    const { from } = state;
    if (
      typeof from === 'string' &&
      from.startsWith('/') &&
      !from.startsWith('//') &&
      !from.startsWith(LOGIN_PATH)
    ) {
      return from;
    }
  }
  return DEFAULT_AUTHENTICATED_PATH;
}
