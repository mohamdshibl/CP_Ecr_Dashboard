import { useAuthStore } from '@/features/auth';
import { registerApiAuthBridge } from '@/lib/api';

import { queryClient } from './query-client';

/**
 * Wires the auth session into the HTTP layer and the query cache.
 * Runs once at startup, before the first render.
 */
export function setupAuth(): void {
  registerApiAuthBridge({
    getToken: () => useAuthStore.getState().token,
    onUnauthorized: () => {
      if (useAuthStore.getState().token) {
        useAuthStore.getState().clearSession('expired');
      }
    },
  });

  // Whenever a session ends (logout, 401, …) drop all cached server data so
  // nothing from the previous user survives into the next session.
  useAuthStore.subscribe((state, previous) => {
    if (previous.token !== null && state.token === null) {
      queryClient.clear();
    }
  });
}
