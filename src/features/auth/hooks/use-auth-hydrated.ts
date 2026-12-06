import { useSyncExternalStore } from 'react';

import { useAuthStore } from '../store/auth-store';

const subscribe = (onChange: () => void) => useAuthStore.persist.onFinishHydration(onChange);
const getSnapshot = () => useAuthStore.persist.hasHydrated();

/**
 * True once the persisted session has been restored. sessionStorage is
 * synchronous so this is true on first render today; guards still honour it
 * so swapping to an async storage cannot cause a flash of the wrong route.
 */
export function useAuthHydrated(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot);
}
