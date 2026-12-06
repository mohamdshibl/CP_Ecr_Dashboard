import { createBrowserRouter, Navigate } from 'react-router';

import { FullPageLoader } from '@/components/full-page-loader';
import { HOME_PATH, ROUTES } from '@/config/routes';
import { GuestRoute, ProtectedRoute } from '@/features/auth';
import { NotFoundPage } from '@/pages/not-found-page';
import { RouteErrorPage } from '@/pages/route-error-page';

import { NAV_ITEMS } from './navigation';

/** Pages are lazy-loaded: each feature ships in its own chunk. */
export const router = createBrowserRouter([
  {
    // Catches render/loader errors from every route below.
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <Navigate to={HOME_PATH} replace /> },
      { path: ROUTES.legacyDashboard, element: <Navigate to={HOME_PATH} replace /> },
      {
        element: <GuestRoute />,
        hydrateFallbackElement: <FullPageLoader />,
        children: [
          {
            path: ROUTES.login,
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
            // The shell (header, menus) is lazy too, so the login screen stays small.
            lazy: async () => {
              const { DashboardLayout } = await import('@/features/dashboard');
              return { element: <DashboardLayout navItems={NAV_ITEMS} /> };
            },
            children: [
              {
                path: ROUTES.invoices,
                lazy: async () => ({
                  Component: (await import('@/features/invoices/pages/invoices-page')).InvoicesPage,
                }),
              },
              {
                path: `${ROUTES.invoices}/:invoiceId`,
                lazy: async () => ({
                  Component: (await import('@/features/invoices/pages/invoice-detail-page')).InvoiceDetailPage,
                }),
              },
              {
                path: ROUTES.profile,
                lazy: async () => ({
                  Component: (await import('@/features/profile/pages/profile-page')).ProfilePage,
                }),
              },
              {
                path: ROUTES.settings,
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
