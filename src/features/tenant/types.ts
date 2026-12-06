import type { EntityId } from '@/features/auth';

/**
 * Tenant as held in client state (React Query cache).
 *
 * Built from GET/PATCH /tenant with an allow-list: `clientSecret` is dropped
 * even if the API includes it. `branches` is reduced to a minimal summary
 * for filters elsewhere; the Settings view does not render it.
 */
export interface TenantDetails {
  id: EntityId;
  /** Tax identity (Registration Identification Number). Read-only. */
  rin: string;
  /** System-assigned tenant code. Read-only. */
  code: string;
  nameAr: string;
  nameEn: string;
  email: string | null;
  phone: string | null;
  syndicateLicenseNumber: string | null;
  logo: string | null;
  logoPrinting: string | null;
  clientId: string;
  /** ISO-8601 timestamp. Read-only. */
  activatedAt: string | null;
  branches: TenantBranchSummary[];
}

/** Minimal branch info, used e.g. for the invoices branch filter. */
export interface TenantBranchSummary {
  id: string;
  code: string | null;
  nameEn: string | null;
  nameAr: string | null;
}

/** Fields PATCH /tenant accepts that may be cleared by sending null. */
export const NULLABLE_TENANT_FIELDS = [
  'logo',
  'logoPrinting',
  'email',
  'phone',
  'syndicateLicenseNumber',
] as const;

export type NullableTenantField = (typeof NULLABLE_TENANT_FIELDS)[number];

/**
 * Body of PATCH /tenant. Every field is optional; only changed fields are sent.
 * `rin`, `code` and `activatedAt` are intentionally absent: the API ignores them.
 */
export type TenantUpdatePayload = Partial<Record<NullableTenantField, string | null>> & {
  clientId?: string;
  clientSecret?: string;
};
