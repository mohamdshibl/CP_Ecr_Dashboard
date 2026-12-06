/**
 * Identifier type used by the ECR API. The login contract does not pin down
 * whether ids are numeric or string (e.g. UUID), so both are accepted.
 */
export type EntityId = string | number;

/** Tenant as returned by POST /auth/login. Contains a secret: never persist as-is. */
export interface LoginTenant {
  id: EntityId;
  rin: string;
  code: string;
  nameAr: string;
  nameEn: string;
  logo: string | null;
  logoPrinting: string | null;
  clientId: string;
  clientSecret: string;
}

/** Branch as returned by POST /auth/login. Contains a secret: never persist as-is. */
export interface LoginBranch {
  id: EntityId;
  nameAr: string;
  nameEn: string;
  code: string;
  rin: string;
  clientId: string;
  clientSecret: string;
  deviceSerialNumber: string | null;
  terminalId: string | null;
  address: string | null;
}

/** Employee profile as returned by POST /auth/login. */
export interface LoginEmployee {
  id: EntityId;
  nameAr: string;
  nameEn: string;
  username: string;
  email: string | null;
  phone: string | null;
  /** ISO-8601 timestamp, or null if never activated. */
  activatedAt: string | null;
  tenant: LoginTenant;
  branch: LoginBranch;
}

export interface LoginRequest {
  username: string;
  password: string;
}

/** HTTP 201 body of POST /auth/login. */
export interface LoginResponse {
  success: true;
  token: string;
  data: LoginEmployee;
}

/** Tenant/branch as kept in client state: secrets removed. */
export type AuthTenant = Omit<LoginTenant, 'clientSecret'>;
export type AuthBranch = Omit<LoginBranch, 'clientSecret'>;

/** The signed-in employee as kept in client state. Contains no secrets. */
export interface AuthUser extends Omit<LoginEmployee, 'tenant' | 'branch'> {
  tenant: AuthTenant;
  branch: AuthBranch;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

/** Why the last session ended; used to explain the redirect on the login page. */
export type SessionEndReason = 'logout' | 'expired';
