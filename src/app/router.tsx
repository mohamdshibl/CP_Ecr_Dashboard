import { createBrowserRouter, Navigate } from 'react-router';

import { FullPageLoader } from '@/components/full-page-loader';
import { DEFAULT_AUTHENTICATED_PATH, GuestRoute, LOGIN_PATH, ProtectedRoute } from '@/features/auth';
import { DashboardLayout } from '@/features/dashboard';
import { NotFoundPage } from '@/pages/not-found-page';

export const router = createBrowserRouter([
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
        element: <DashboardLayout />,
        children: [
          {
            path: DEFAULT_AUTHENTICATED_PATH,
            lazy: async () => ({
              Component: (await import('@/features/dashboard/pages/dashboard-page')).DashboardPage,
            }),
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);
