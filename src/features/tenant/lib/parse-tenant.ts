import type { EntityId } from '@/features/auth';
import { isRecord, toId, toRequiredText, toText } from '@/lib/normalize';

import type { TenantBranchSummary, TenantDetails } from '../types';

function isEntityId(value: unknown): value is EntityId {
  return typeof value === 'string' || typeof value === 'number';
}

function parseBranches(value: unknown): TenantBranchSummary[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry): TenantBranchSummary[] => {
    if (!isRecord(entry)) return [];
    const id = toId(entry.id);
    return id ? [{ id, code: toText(entry.code), nameEn: toText(entry.nameEn), nameAr: toText(entry.nameAr) }] : [];
  });
}

/**
 * Parses `{ success: true, data: Tenant }` into TenantDetails using an
 * allow-list (drops clientSecret and anything unexpected; branches are
 * reduced to id/code/names). Text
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
    branches: parseBranches(data.branches),
  };
}
