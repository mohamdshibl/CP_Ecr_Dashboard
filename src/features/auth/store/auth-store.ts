import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { isRestorableSession } from '../lib/session';
import type { AuthSession, AuthUser, SessionEndReason } from '../types';

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  /** Not persisted. Set when a session ends so the login page can explain why. */
  endReason: SessionEndReason | null;
  setSession: (session: AuthSession) => void;
  clearSession: (reason: SessionEndReason) => void;
}

type PersistedAuthState = Pick<AuthState, 'token' | 'user'>;

export const AUTH_STORAGE_KEY = 'ecr-dashboard.auth';

/**
 * Single owner of the client auth session.
 *
 * Persistence: sessionStorage (scoped to the tab, cleared when it closes),
 * holding only the token and the sanitized user. Restored data is validated
 * and dropped if malformed or if the JWT `exp` has passed.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      endReason: null,
      setSession: ({ token, user }) => {
        set({ token, user, endReason: null });
      },
      clearSession: (reason) => {
        // 1) Update in-memory state: subscribers (route guards, header) react immediately.
        set({ token: null, user: null, endReason: reason });
        // 2) Remove the persisted entry entirely rather than leaving `{ token: null }` behind.
        useAuthStore.persist.clearStorage();
      },
    }),
    {
      name: AUTH_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ token, user }): PersistedAuthState => ({ token, user }),
      merge: (persisted, current) =>
        isRestorableSession(persisted)
          ? { ...current, token: persisted.token, user: persisted.user }
          : current,
    },
  ),
);

export const selectIsAuthenticated = (state: AuthState): boolean =>
  state.token !== null && state.user !== null;
