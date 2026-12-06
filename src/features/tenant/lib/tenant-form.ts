import { z } from 'zod';

import { NULLABLE_TENANT_FIELDS, type TenantDetails, type TenantUpdatePayload } from '../types';

/** Lenient: international formats with optional +, spaces, dashes, parentheses. */
const PHONE_PATTERN = /^\+?[0-9\s()-]{6,20}$/;
const emailFormat = z.email();

const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `${label} must be at most ${max} characters.`);

export const tenantFormSchema = z.object({
  logo: optionalText(2048, 'Logo URL'),
  logoPrinting: optionalText(2048, 'Printing logo URL'),
  email: optionalText(255, 'Email').refine(
    (value) => value === '' || emailFormat.safeParse(value).success,
    'Enter a valid email address.',
  ),
  phone: optionalText(32, 'Phone').refine(
    (value) => value === '' || PHONE_PATTERN.test(value),
    'Enter a valid phone number.',
  ),
  syndicateLicenseNumber: optionalText(100, 'Syndicate license number'),
  clientId: z.string().trim().min(1, 'Client ID is required.').max(255, 'Client ID is too long.'),
  /** Empty = keep the current secret. Not trimmed: treated like a password. */
  clientSecret: z
    .string()
    .max(255, 'Client secret is too long.')
    .refine((value) => value === '' || value.trim() !== '', 'Client secret cannot be only spaces.'),
});

export type TenantFormInput = z.input<typeof tenantFormSchema>;
export type TenantFormValues = z.output<typeof tenantFormSchema>;
export type TenantFormField = keyof TenantFormValues;

export const TENANT_FORM_FIELDS = Object.keys(tenantFormSchema.shape) as TenantFormField[];

export function toTenantFormValues(tenant: TenantDetails): TenantFormInput {
  return {
    logo: tenant.logo ?? '',
    logoPrinting: tenant.logoPrinting ?? '',
    email: tenant.email ?? '',
    phone: tenant.phone ?? '',
    syndicateLicenseNumber: tenant.syndicateLicenseNumber ?? '',
    clientId: tenant.clientId,
    clientSecret: '',
  };
}

/**
 * Diffs validated form values against the current tenant and returns only
 * what changed. A cleared nullable field is sent as null.
 */
export function buildTenantPatch(tenant: TenantDetails, values: TenantFormValues): TenantUpdatePayload {
  const payload: TenantUpdatePayload = {};

  for (const field of NULLABLE_TENANT_FIELDS) {
    const next = values[field] === '' ? null : values[field];
    if (next !== tenant[field]) payload[field] = next;
  }
  if (values.clientId !== tenant.clientId) payload.clientId = values.clientId;
  if (values.clientSecret !== '') payload.clientSecret = values.clientSecret;

  return payload;
}

export function isEmptyPatch(payload: TenantUpdatePayload): boolean {
  return Object.keys(payload).length === 0;
}
