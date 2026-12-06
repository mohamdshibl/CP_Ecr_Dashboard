import { Navigate, Outlet } from 'react-router';

import { LOGIN_PATH, useAuthStore, useLogout } from '@/features/auth';

import type { NavItem } from '../types';
import { DashboardHeader } from './dashboard-header';

/** Shell for authenticated pages. Must be rendered inside ProtectedRoute. */
export function DashboardLayout({ navItems }: { navItems: NavItem[] }) {
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();

  // ProtectedRoute guarantees a user; this narrows the type safely.
  if (!user) return <Navigate to={LOGIN_PATH} replace />;

  return (
    <div className="min-h-svh bg-muted/40">
      <DashboardHeader user={user} navItems={navItems} onLogout={logout} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
