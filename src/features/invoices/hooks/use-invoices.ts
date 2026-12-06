import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api';

import { getInvoice, getInvoices } from '../api/invoices-api';
import type { InvoiceDetail, InvoiceFilters, InvoicePage } from '../types';

export const invoiceKeys = {
  all: ['invoices'] as const,
  list: (filters: InvoiceFilters) => ['invoices', 'list', filters] as const,
  detail: (id: string) => ['invoices', 'detail', id] as const,
};

export function useInvoices(filters: InvoiceFilters) {
  return useQuery<InvoicePage, ApiError>({
    queryKey: invoiceKeys.list(filters),
    queryFn: ({ signal }) => getInvoices(filters, signal),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  });
}

export function useInvoice(id: string) {
  return useQuery<InvoiceDetail, ApiError>({
    queryKey: invoiceKeys.detail(id),
    queryFn: ({ signal }) => getInvoice(id, signal),
  });
}
