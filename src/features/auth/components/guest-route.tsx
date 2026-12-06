import { Navigate, Outlet, useLocation } from 'react-router';

import { useAuthHydrated } from '../hooks/use-auth-hydrated';
import { getPostLoginPath } from '../lib/redirect';
import { selectIsAuthenticated, useAuthStore } from '../store/auth-store';
import { FullPageLoader } from '@/components/full-page-loader';

/** Renders child routes only when signed out; otherwise continues into the app. */
export function GuestRoute() {
  const hydrated = useAuthHydrated();
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const location = useLocation();

  if (!hydrated) return <FullPageLoader />;
  if (isAuthenticated) return <Navigate to={getPostLoginPath(location.state)} replace />;

  return <Outlet />;
}
