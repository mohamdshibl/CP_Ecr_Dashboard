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
