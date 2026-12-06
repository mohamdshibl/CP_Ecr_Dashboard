import type { AuthUser, EntityId, LoginEmployee, LoginResponse } from '../types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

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
 * Builds the client-side user from the login payload using an explicit
 * allow-list, so clientSecret (and any field the API adds later) is never
 * stored in memory or in sessionStorage.
 */
export function toAuthUser(employee: LoginEmployee): AuthUser {
  const { tenant, branch } = employee;
  return {
    id: employee.id,
    nameAr: employee.nameAr,
    nameEn: employee.nameEn,
    username: employee.username,
    email: employee.email,
    phone: employee.phone,
    activatedAt: employee.activatedAt,
    tenant: {
      id: tenant.id,
      rin: tenant.rin,
      code: tenant.code,
      nameAr: tenant.nameAr,
      nameEn: tenant.nameEn,
      logo: tenant.logo,
      logoPrinting: tenant.logoPrinting,
      clientId: tenant.clientId,
    },
    branch: {
      id: branch.id,
      nameAr: branch.nameAr,
      nameEn: branch.nameEn,
      code: branch.code,
      rin: branch.rin,
      clientId: branch.clientId,
      deviceSerialNumber: branch.deviceSerialNumber,
      terminalId: branch.terminalId,
      address: branch.address,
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

/** Validates a session restored from storage. Anything unexpected is discarded. */
export function isRestorableSession(value: unknown): value is { token: string; user: AuthUser } {
  return (
    isRecord(value) &&
    typeof value.token === 'string' &&
    value.token.length > 0 &&
    !isTokenExpired(value.token) &&
    isRecord(value.user) &&
    isEntityId(value.user.id) &&
    isRecord(value.user.tenant) &&
    !('clientSecret' in value.user.tenant) &&
    isRecord(value.user.branch) &&
    !('clientSecret' in value.user.branch)
  );
}
