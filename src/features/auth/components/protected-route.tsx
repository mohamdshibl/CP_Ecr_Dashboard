import { Navigate, Outlet, useLocation } from 'react-router';

import { useAuthHydrated } from '../hooks/use-auth-hydrated';
import { LOGIN_PATH, type LoginLocationState } from '../lib/redirect';
import { selectIsAuthenticated, useAuthStore } from '../store/auth-store';
import { FullPageLoader } from '@/components/full-page-loader';

/** Renders child routes only for an authenticated session. */
export function ProtectedRoute() {
  const hydrated = useAuthHydrated();
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const endReason = useAuthStore((state) => state.endReason);
  const location = useLocation();

  if (!hydrated) return <FullPageLoader />;

  if (!isAuthenticated) {
    // After an explicit logout, don't send the user back to where they were.
    const state: LoginLocationState | undefined =
      endReason === 'logout' ? undefined : { from: `${location.pathname}${location.search}${location.hash}` };
    return <Navigate to={LOGIN_PATH} replace state={state} />;
  }

  return <Outlet />;
}
