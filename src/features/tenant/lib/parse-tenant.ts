import type { EntityId } from '@/features/auth';
import { isRecord, toRequiredText, toText } from '@/lib/normalize';

import type { TenantDetails } from '../types';

function isEntityId(value: unknown): value is EntityId {
  return typeof value === 'string' || typeof value === 'number';
}

/**
 * Parses `{ success: true, data: Tenant }` into TenantDetails using an
 * allow-list (drops clientSecret, branches and anything unexpected). Text
 * fields are normalized to strings whatever type the API sent.
 * Returns null if the envelope or the tenant id is missing.
 */
export function parseTenantResponse(body: unknown): TenantDetails | null {
  if (!isRecord(body) || body.success !== true || !isRecord(body.data)) return null;
  const data = body.data;
  if (!isEntityId(data.id)) return null;

  return {
    id: data.id,
    rin: toRequiredText(data.rin),
    code: toRequiredText(data.code),
    nameAr: toRequiredText(data.nameAr),
    nameEn: toRequiredText(data.nameEn),
    clientId: toRequiredText(data.clientId),
    email: toText(data.email),
    phone: toText(data.phone),
    syndicateLicenseNumber: toText(data.syndicateLicenseNumber),
    logo: toText(data.logo),
    logoPrinting: toText(data.logoPrinting),
    activatedAt: toText(data.activatedAt),
  };
}
