/**
 * Every in-app path, in one place. Features link to each other through these
 * constants instead of importing each other's modules (which also keeps the
 * router free of eager imports of lazily-loaded features).
 */
export const ROUTES = {
  login: '/login',
  invoices: '/invoices',
  invoice: (id: string) => `/invoices/${encodeURIComponent(id)}`,
  profile: '/profile',
  settings: '/settings',
  /** Legacy landing path; redirects to the invoices list. */
  legacyDashboard: '/dashboard',
} as const;

/** Where users land after signing in. */
export const HOME_PATH = ROUTES.invoices;
