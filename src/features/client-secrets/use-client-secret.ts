import { useQuery } from '@tanstack/react-query';

import type { EntityId } from '@/features/auth';
import type { ApiError } from '@/lib/api';

import { getBranchClientSecret, getTenantClientSecret } from './client-secrets-api';

/**
 * Secrets are fetched only when a screen explicitly enables the query, are
 * never persisted, and are evicted from the in-memory cache as soon as no
 * component uses them.
 */
const SECRET_QUERY_OPTIONS = {
  staleTime: 0,
  gcTime: 0,
  retry: false,
  refetchOnWindowFocus: false,
} as const;

export const clientSecretKeys = {
  tenant: ['client-secret', 'tenant'] as const,
  branch: (branchId: EntityId) => ['client-secret', 'branch', branchId] as const,
};

export function useTenantClientSecret({ enabled }: { enabled: boolean }) {
  return useQuery<string, ApiError>({
    queryKey: clientSecretKeys.tenant,
    queryFn: getTenantClientSecret,
    enabled,
    ...SECRET_QUERY_OPTIONS,
  });
}

export function useBranchClientSecret(branchId: EntityId, { enabled }: { enabled: boolean }) {
  return useQuery<string, ApiError>({
    queryKey: clientSecretKeys.branch(branchId),
    queryFn: () => getBranchClientSecret(branchId),
    enabled,
    ...SECRET_QUERY_OPTIONS,
  });
}
