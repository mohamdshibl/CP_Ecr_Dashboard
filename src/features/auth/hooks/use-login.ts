import { useMutation } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api';

import { login } from '../api/auth-api';
import { useAuthStore } from '../store/auth-store';
import type { AuthSession, LoginRequest } from '../types';

export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation<AuthSession, ApiError, LoginRequest>({
    mutationKey: ['auth', 'login'],
    mutationFn: login,
    onSuccess: setSession,
  });
}
