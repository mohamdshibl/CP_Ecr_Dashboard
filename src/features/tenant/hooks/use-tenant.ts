import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { clientSecretKeys } from '@/features/client-secrets';
import type { ApiError } from '@/lib/api';

import { getTenant, updateTenant } from '../api/tenant-api';
import type { TenantBranchSummary, TenantDetails, TenantUpdatePayload } from '../types';

export const tenantKeys = {
  detail: ['tenant'] as const,
};

export function useTenant() {
  return useQuery<TenantDetails, ApiError>({
    queryKey: tenantKeys.detail,
    queryFn: getTenant,
  });
}

const selectBranches = (tenant: TenantDetails): TenantBranchSummary[] => tenant.branches;

/** The tenant's branches, from the same cached GET /tenant request. */
export function useTenantBranches() {
  return useQuery<TenantDetails, ApiError, TenantBranchSummary[]>({
    queryKey: tenantKeys.detail,
    queryFn: getTenant,
    select: selectBranches,
  });
}

export function useUpdateTenant() {
  const queryClient = useQueryClient();

  return useMutation<TenantDetails, ApiError, TenantUpdatePayload>({
    mutationKey: ['tenant', 'update'],
    mutationFn: updateTenant,
    // The payload may contain a new clientSecret: do not keep finished
    // mutations (and their variables) in the mutation cache.
    gcTime: 0,
    onSuccess: async (tenant, payload) => {
      queryClient.setQueryData(tenantKeys.detail, tenant);
      if (payload.clientSecret !== undefined) {
        // Drop any revealed copy of the old secret; an open reveal refetches.
        await queryClient.resetQueries({ queryKey: clientSecretKeys.tenant });
      }
    },
  });
}
