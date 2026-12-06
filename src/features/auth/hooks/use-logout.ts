import { useCallback } from 'react';

import { useAuthStore } from '../store/auth-store';

/**
 * Ends the session client-side. The API exposes no logout endpoint, so the
 * token is discarded locally; cached server data is cleared by the session
 * listener registered in src/app (see setup-auth.ts) and the route guard
 * redirects to /login.
 */
export function useLogout(): () => void {
  const clearSession = useAuthStore((state) => state.clearSession);
  return useCallback(() => {
    clearSession('logout');
  }, [clearSession]);
}
