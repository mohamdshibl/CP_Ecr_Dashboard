import { createBrowserRouter, Navigate } from 'react-router';

import { FullPageLoader } from '@/components/full-page-loader';
import { DEFAULT_AUTHENTICATED_PATH, GuestRoute, LOGIN_PATH, ProtectedRoute } from '@/features/auth';
import { DashboardLayout } from '@/features/dashboard';
import { TENANT_PATH } from '@/features/tenant';
import { NotFoundPage } from '@/pages/not-found-page';
import { RouteErrorPage } from '@/pages/route-error-page';

import { NAV_ITEMS } from './navigation';

export const router = createBrowserRouter([
  {
    // Catches render/loader errors from every route below.
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <Navigate to={DEFAULT_AUTHENTICATED_PATH} replace /> },
      {
        element: <GuestRoute />,
        hydrateFallbackElement: <FullPageLoader />,
        children: [
          {
            path: LOGIN_PATH,
            lazy: async () => ({
              Component: (await import('@/features/auth/pages/login-page')).LoginPage,
            }),
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        hydrateFallbackElement: <FullPageLoader />,
        children: [
          {
            element: <DashboardLayout navItems={NAV_ITEMS} />,
            children: [
              {
                path: DEFAULT_AUTHENTICATED_PATH,
                lazy: async () => ({
                  Component: (await import('@/features/dashboard/pages/dashboard-page')).DashboardPage,
                }),
              },
              {
                path: TENANT_PATH,
                lazy: async () => ({
                  Component: (await import('@/features/tenant/pages/tenant-page')).TenantPage,
                }),
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
