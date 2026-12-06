import { getApiErrorMessage, type ApiError } from '@/lib/api';

import type { InvoiceStatus, InvoiceType } from '../types';

export const STATUS_LABELS: Record<InvoiceStatus, string> = {
  NEW: 'New',
  INPROGRESS: 'In progress',
  VALID: 'Valid',
  INVALID: 'Invalid',
  CANCELLED: 'Cancelled',
};

export const TYPE_LABELS: Record<InvoiceType, string> = {
  REGULAR: 'Regular',
  RETURN: 'Return',
};

export const STATUS_CLASSES: Record<InvoiceStatus, string> = {
  NEW: 'bg-secondary text-secondary-foreground',
  INPROGRESS: 'bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300',
  VALID: 'bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300',
  INVALID: 'bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300',
  CANCELLED: 'bg-muted text-muted-foreground line-through decoration-1',
};

export function isInvoiceStatus(value: string | null): value is InvoiceStatus {
  return value !== null && value in STATUS_LABELS;
}

export function isInvoiceType(value: string | null): value is InvoiceType {
  return value !== null && value in TYPE_LABELS;
}

export function getInvoiceListErrorMessage(error: ApiError): string {
  return getApiErrorMessage(error, {
    badRequest: 'Some filters are not valid. Reset the filters and try again.',
    forbidden: 'You do not have permission to view invoices.',
    notFound: 'The invoices service could not be found. Please contact support.',
  });
}

export function getInvoiceDetailErrorMessage(error: ApiError): string {
  return getApiErrorMessage(error, {
    badRequest: 'This invoice link is not valid.',
    forbidden: 'You do not have permission to view this invoice.',
    notFound: 'This invoice was not found. It may have been removed or belong to another tenant.',
  });
}
