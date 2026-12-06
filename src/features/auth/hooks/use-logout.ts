import { useCallback } from 'react';

import { revokeToken } from '../api/auth-api';
import { useAuthStore } from '../store/auth-store';

/**
 * Logs the user out.
 *
 * Order matters:
 * 1. Read the current token (needed for the optional server call).
 * 2. Delete the session locally FIRST: memory + sessionStorage. From this
 *    moment the user is logged out, whatever the network does.
 *    - ProtectedRoute re-renders and redirects to /login.
 *    - setup-auth.ts clears the React Query cache.
 * 3. Tell the server, if VITE_AUTH_LOGOUT_PATH is configured. Fire-and-forget:
 *    a failure or timeout cannot bring the session back.
 */
export function useLogout(): () => void {
  const clearSession = useAuthStore((state) => state.clearSession);

  return useCallback(() => {
    const { token } = useAuthStore.getState();
    clearSession('logout');
    if (token) void revokeToken(token);
  }, [clearSession]);
}
