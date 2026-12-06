import { env } from '@/config/env';
import { ApiError, apiClient } from '@/lib/api';

import { isLoginResponse, toAuthUser } from '../lib/session';
import type { AuthSession, LoginRequest } from '../types';

/**
 * POST /auth/login. Resolves with a sanitized session (no client secrets).
 * Rejects with ApiError.
 */
export async function login(credentials: LoginRequest): Promise<AuthSession> {
  const response = await apiClient.post<unknown>('/auth/login', credentials, { skipAuth: true });

  if (!isLoginResponse(response.data)) {
    throw new ApiError({
      kind: 'unknown',
      status: response.status,
      message: 'Unexpected login response from server.',
    });
  }

  return { token: response.data.token, user: toAuthUser(response.data.data) };
}

/**
 * Best-effort server-side logout (token revocation).
 *
 * The token is passed explicitly because by the time this runs the client
 * session has already been cleared. Resolves even if the request fails:
 * logging out must never depend on the server.
 */
export async function revokeToken(token: string): Promise<void> {
  if (!env.authLogoutPath) return;
  try {
    await apiClient.post(env.authLogoutPath, null, {
      skipAuth: true,
      headers: { Authorization: `Bearer ${token}` },
      timeout: 5_000,
    });
  } catch {
    // Ignored on purpose: the local session is already gone.
  }
}
