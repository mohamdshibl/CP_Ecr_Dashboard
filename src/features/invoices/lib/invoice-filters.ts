import { INVOICE_STATUSES, INVOICE_TYPES, type InvoiceFilters, type InvoiceStatus, type InvoiceType } from '../types';

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

function isOneOf<T extends string>(options: readonly T[], value: string | null): value is T {
  return value !== null && (options as readonly string[]).includes(value);
}

function toPositiveInt(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : fallback;
}

/**
 * Filters live in the URL (shareable, survive reload, work with Back).
 * Invalid or unknown values fall back to defaults instead of reaching the API.
 */
export function parseInvoiceFilters(params: URLSearchParams): InvoiceFilters {
  const limit = toPositiveInt(params.get('limit'), DEFAULT_LIMIT);
  const search = params.get('search')?.trim();
  const status = params.get('status');
  const type = params.get('type');
  const branchId = params.get('branchId')?.trim();

  return {
    page: toPositiveInt(params.get('page'), DEFAULT_PAGE),
    limit: (PAGE_SIZE_OPTIONS as readonly number[]).includes(limit) ? limit : DEFAULT_LIMIT,
    ...(search ? { search } : {}),
    ...(isOneOf<InvoiceStatus>(INVOICE_STATUSES, status) ? { status } : {}),
    ...(isOneOf<InvoiceType>(INVOICE_TYPES, type) ? { type } : {}),
    ...(branchId ? { branchId } : {}),
  };
}

/** Serializes filters back to the URL, leaving out defaults. */
export function toInvoiceSearchParams(filters: InvoiceFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.page !== DEFAULT_PAGE) params.set('page', String(filters.page));
  if (filters.limit !== DEFAULT_LIMIT) params.set('limit', String(filters.limit));
  if (filters.search) params.set('search', filters.search);
  if (filters.status) params.set('status', filters.status);
  if (filters.type) params.set('type', filters.type);
  if (filters.branchId) params.set('branchId', filters.branchId);
  return params;
}

export function hasActiveFilters(filters: InvoiceFilters): boolean {
  return Boolean(filters.search ?? filters.status ?? filters.type ?? filters.branchId);
}
