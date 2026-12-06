import { isRecord, toRequiredText, toText } from '@/lib/normalize';

import type { AuthSession, AuthUser, EntityId, LoginResponse } from '../types';

function isEntityId(value: unknown): value is EntityId {
  return typeof value === 'string' || typeof value === 'number';
}

/** Minimal structural check of the login payload before we trust it. */
export function isLoginResponse(value: unknown): value is LoginResponse {
  if (!isRecord(value) || value.success !== true) return false;
  if (typeof value.token !== 'string' || value.token.length === 0) return false;
  const data = value.data;
  return (
    isRecord(data) &&
    isEntityId(data.id) &&
    typeof data.username === 'string' &&
    isRecord(data.tenant) &&
    isEntityId(data.tenant.id) &&
    isRecord(data.branch) &&
    isEntityId(data.branch.id)
  );
}

/**
 * Builds the client-side user from untrusted JSON (the login payload, or a
 * session restored from storage) using an explicit allow-list, so clientSecret
 * and any field the API adds later are never stored. Every text field is
 * normalized to a string, whatever type the API sent. Returns null if the
 * identifying fields are missing.
 */
export function toAuthUser(raw: unknown): AuthUser | null {
  if (!isRecord(raw) || !isEntityId(raw.id) || !isRecord(raw.tenant) || !isRecord(raw.branch)) return null;
  const { tenant, branch } = raw;
  if (!isEntityId(tenant.id) || !isEntityId(branch.id)) return null;

  return {
    id: raw.id,
    nameAr: toRequiredText(raw.nameAr),
    nameEn: toRequiredText(raw.nameEn),
    username: toRequiredText(raw.username),
    email: toText(raw.email),
    phone: toText(raw.phone),
    activatedAt: toText(raw.activatedAt),
    tenant: {
      id: tenant.id,
      rin: toRequiredText(tenant.rin),
      code: toRequiredText(tenant.code),
      nameAr: toRequiredText(tenant.nameAr),
      nameEn: toRequiredText(tenant.nameEn),
      logo: toText(tenant.logo),
      logoPrinting: toText(tenant.logoPrinting),
      clientId: toRequiredText(tenant.clientId),
    },
    branch: {
      id: branch.id,
      nameAr: toRequiredText(branch.nameAr),
      nameEn: toRequiredText(branch.nameEn),
      code: toRequiredText(branch.code),
      rin: toRequiredText(branch.rin),
      clientId: toRequiredText(branch.clientId),
      deviceSerialNumber: toText(branch.deviceSerialNumber),
      terminalId: toText(branch.terminalId),
      address: toText(branch.address),
    },
  };
}

/**
 * Returns the `exp` claim (ms since epoch) if the token is a JWT that carries
 * one, otherwise null. The signature is NOT verified; this is only used to
 * avoid restoring a session that is already known to be expired.
 */
export function getTokenExpiry(token: string): number | null {
  const payload = token.split('.')[1];
  if (!payload) return null;
  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded: unknown = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')));
    return isRecord(decoded) && typeof decoded.exp === 'number' ? decoded.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string, now: number = Date.now()): boolean {
  const expiry = getTokenExpiry(token);
  return expiry !== null && expiry <= now;
}

/**
 * Rebuilds a session restored from storage. Anything malformed or expired is
 * discarded; the user goes through the same allow-list/normalization as login,
 * which also repairs sessions saved by older versions of the app.
 */
export function restoreSession(value: unknown): AuthSession | null {
  if (!isRecord(value) || typeof value.token !== 'string' || value.token.length === 0) return null;
  if (isTokenExpired(value.token)) return null;
  const user = toAuthUser(value.user);
  return user ? { token: value.token, user } : null;
}
