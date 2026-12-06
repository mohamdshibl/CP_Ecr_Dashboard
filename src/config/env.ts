function requireEnv(name: keyof ImportMetaEnv, value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw new Error(`Missing required environment variable ${name}. See .env.example.`);
  }
  return trimmed;
}

function optionalEnv(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed === '' ? null : trimmed;
}

/** Validated, typed runtime configuration. Read env values from here only. */
export const env = {
  apiBaseUrl: requireEnv('VITE_API_BASE_URL', import.meta.env.VITE_API_BASE_URL).replace(/\/+$/, ''),
  /** Server logout endpoint, relative to the API base URL. null = client-only logout. */
  authLogoutPath: optionalEnv(import.meta.env.VITE_AUTH_LOGOUT_PATH),
} as const;
