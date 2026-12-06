function requireEnv(name: keyof ImportMetaEnv, value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw new Error(`Missing required environment variable ${name}. See .env.example.`);
  }
  return trimmed;
}

/** Validated, typed runtime configuration. Read env values from here only. */
export const env = {
  apiBaseUrl: requireEnv('VITE_API_BASE_URL', import.meta.env.VITE_API_BASE_URL).replace(/\/+$/, ''),
} as const;
