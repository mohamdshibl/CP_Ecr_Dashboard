# ECR Dashboard

React 19 + TypeScript + Vite dashboard for the ECR (Electronic Cash Register) platform.

## Getting started

```bash
npm install
cp .env.example .env   # adjust if needed
npm run dev            # http://localhost:5173
```

## Scripts

| Script              | Purpose                                 |
| ------------------- | --------------------------------------- |
| `npm run dev`       | Start the Vite dev server (with API proxy) |
| `npm run typecheck` | Strict TypeScript check (`tsc -b`)      |
| `npm run lint`      | ESLint (typescript-eslint strict, type-checked) |
| `npm run build`     | Type check and production build to `dist/` |
| `npm run preview`   | Serve the production build locally      |

## Environment

| Variable            | Exposed to browser | Description |
| ------------------- | ------------------ | ----------- |
| `VITE_API_BASE_URL` | yes                | API base URL. `/api/v1` in development (via proxy) or the full URL, e.g. `https://ecr.api.cpdev.site/api/v1`. |
| `API_PROXY_TARGET`  | no (dev server only) | Origin the dev proxy forwards `/api` to. Empty disables the proxy. |

The API does not currently answer CORS preflight requests, so in development the
browser calls the Vite dev server, which forwards `/api/*` to the API host. A
production deployment needs either CORS enabled on the API for the dashboard
origin, or a same-origin reverse proxy.

## Structure

```
src/
  app/          App shell: providers, router, QueryClient, auth wiring
  components/   Shared components (ui/ = shadcn/ui primitives, kept as generated)
  config/       Validated environment configuration
  features/
    auth/            Login, session store, route guards
    client-secrets/  On-demand tenant/branch client secret retrieval
    dashboard/       Authenticated layout and placeholder dashboard
  lib/api/      Axios client, error normalization
  pages/        App-level pages (404)
```

## Authentication

- `POST /auth/login` returns a bearer token and the employee profile.
- Only the token and a sanitized profile (no `clientSecret`) are kept, in
  `sessionStorage` (per tab, cleared when the tab closes).
- Any authenticated request answered with 401 ends the session and returns the
  user to `/login`, which then returns them to the page they were on.
- Tenant/branch client secrets are fetched on demand from
  `GET /tenant/client-secret` and `GET /branches/{id}/client-secret`; they are
  never persisted or kept in the query cache after use.
