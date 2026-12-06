/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the ECR API, e.g. https://ecr.api.cpdev.site/api/v1 or /api/v1 behind the dev proxy. */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
