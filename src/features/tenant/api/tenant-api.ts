import { ApiError, apiClient } from '@/lib/api';

import { parseTenantResponse } from '../lib/parse-tenant';
import type { TenantDetails, TenantUpdatePayload } from '../types';

function unexpectedResponse(status: number): ApiError {
  return new ApiError({ kind: 'unknown', status, message: 'Unexpected tenant response from server.' });
}

/** GET /tenant: the signed-in employee's tenant. */
export async function getTenant(): Promise<TenantDetails> {
  const response = await apiClient.get<unknown>('/tenant');
  const tenant = parseTenantResponse(response.data);
  if (!tenant) throw unexpectedResponse(response.status);
  return tenant;
}

/**
 * PATCH /tenant. Resolves with the updated tenant. If the response body does
 * not carry the tenant, the fresh state is read back with GET /tenant so the
 * cache never holds a guessed value.
 */
export async function updateTenant(payload: TenantUpdatePayload): Promise<TenantDetails> {
  const response = await apiClient.patch<unknown>('/tenant', payload);
  return parseTenantResponse(response.data) ?? getTenant();
}
