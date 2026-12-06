import { ApiError, apiClient } from '@/lib/api';

import type { EntityId } from '@/features/auth';

/**
 * ASSUMPTION: the response shape of these endpoints is not documented yet.
 * We expect `{ success: true, data: { clientSecret: string } }` and reject
 * anything else rather than guess. Confirm with the backend team.
 */
interface ClientSecretResponse {
  success: true;
  data: { clientSecret: string };
}

function isClientSecretResponse(value: unknown): value is ClientSecretResponse {
  if (typeof value !== 'object' || value === null) return false;
  const { success, data } = value as Record<string, unknown>;
  return (
    success === true &&
    typeof data === 'object' &&
    data !== null &&
    typeof (data as Record<string, unknown>).clientSecret === 'string'
  );
}

async function fetchClientSecret(url: string): Promise<string> {
  const response = await apiClient.get<unknown>(url);
  if (!isClientSecretResponse(response.data)) {
    throw new ApiError({
      kind: 'unknown',
      status: response.status,
      message: 'Unexpected client secret response from server.',
    });
  }
  return response.data.data.clientSecret;
}

/** GET /tenant/client-secret (tenant of the signed-in employee). */
export function getTenantClientSecret(): Promise<string> {
  return fetchClientSecret('/tenant/client-secret');
}

/** GET /branches/{id}/client-secret */
export function getBranchClientSecret(branchId: EntityId): Promise<string> {
  return fetchClientSecret(`/branches/${encodeURIComponent(String(branchId))}/client-secret`);
}
