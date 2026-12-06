/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the ECR API, e.g. https://ecr.api.cpdev.site/api/v1 or /api/v1 behind the dev proxy. */
  readonly VITE_API_BASE_URL?: string;
  /** Optional server logout endpoint, e.g. /auth/logout. Unset = client-only logout. */
  readonly VITE_AUTH_LOGOUT_PATH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
