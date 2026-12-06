import { getApiErrorMessage, type ApiError } from '@/lib/api';

import { TENANT_FORM_FIELDS, type TenantFormField } from './tenant-form';

export const DUPLICATE_CLIENT_ID_MESSAGE = 'This client ID is already used by another tenant.';

export function getTenantUpdateErrorMessage(error: ApiError): string {
  return getApiErrorMessage(error, {
    conflict: `${DUPLICATE_CLIENT_ID_MESSAGE} Choose a different one.`,
    forbidden: 'You do not have permission to update tenant settings.',
    notFound: 'Your tenant could not be found. Please contact support.',
    fallback: 'Could not save your changes. Please try again.',
  });
}

export function getTenantLoadErrorMessage(error: ApiError): string {
  return getApiErrorMessage(error, {
    forbidden: 'You do not have permission to view tenant settings.',
    notFound: 'Your tenant could not be found. Please contact support.',
  });
}

/**
 * Field errors to show inline: server validation errors for known fields,
 * and the duplicate-clientId conflict (409) on the Client ID field.
 */
export function getTenantFieldErrors(error: ApiError): Partial<Record<TenantFormField, string>> {
  const result: Partial<Record<TenantFormField, string>> = {};
  for (const field of TENANT_FORM_FIELDS) {
    const message = error.fieldErrors[field];
    if (message) result[field] = message;
  }
  if (error.status === 409) result.clientId ??= DUPLICATE_CLIENT_ID_MESSAGE;
  return result;
}
