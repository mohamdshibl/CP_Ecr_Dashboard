import axios, { AxiosHeaders } from 'axios';

import { env } from '@/config/env';

import { toApiError } from './api-error';

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Do not attach the Bearer token (e.g. for the login request itself). */
    skipAuth?: boolean;
  }
}

/**
 * Bridge between the HTTP layer and whoever owns the session. Keeps this
 * module free of feature imports; the auth feature registers itself at startup.
 */
export interface ApiAuthBridge {
  getToken: () => string | null;
  /** Called when an authenticated request is rejected with 401. */
  onUnauthorized: () => void;
}

let authBridge: ApiAuthBridge | null = null;

export function registerApiAuthBridge(bridge: ApiAuthBridge): void {
  authBridge = bridge;
}

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 30_000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'x-client-type': 'dashboard',
  },
});

apiClient.interceptors.request.use((config) => {
  if (config.skipAuth) return config;

  const token = authBridge?.getToken();
  if (token) {
    config.headers = AxiosHeaders.from(config.headers);
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = toApiError(error);
    const sentWithToken =
      axios.isAxiosError(error) && Boolean(error.config?.headers.get('Authorization'));

    if (apiError.status === 401 && sentWithToken) {
      authBridge?.onUnauthorized();
    }
    return Promise.reject(apiError);
  },
);
