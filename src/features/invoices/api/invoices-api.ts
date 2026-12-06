import { ApiError, apiClient } from '@/lib/api';

import { parseInvoiceDetail, parseInvoicePage } from '../lib/parse-invoice';
import type { InvoiceDetail, InvoiceFilters, InvoicePage } from '../types';

function unexpectedResponse(status: number): ApiError {
  return new ApiError({ kind: 'unknown', status, message: 'Unexpected invoice response from server.' });
}

/** GET /invoices. Unset optional filters are omitted (all branches by default). */
export async function getInvoices(filters: InvoiceFilters, signal?: AbortSignal): Promise<InvoicePage> {
  const response = await apiClient.get<unknown>('/invoices', { params: filters, signal });
  const page = parseInvoicePage(response.data);
  if (!page) throw unexpectedResponse(response.status);
  return page;
}

/** GET /invoices/{id} */
export async function getInvoice(id: string, signal?: AbortSignal): Promise<InvoiceDetail> {
  const response = await apiClient.get<unknown>(`/invoices/${encodeURIComponent(id)}`, { signal });
  const invoice = parseInvoiceDetail(response.data);
  if (!invoice) throw unexpectedResponse(response.status);
  return invoice;
}
