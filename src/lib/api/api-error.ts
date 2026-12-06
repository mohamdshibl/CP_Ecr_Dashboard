import { isAxiosError } from 'axios';

import type { ApiErrorBody, ApiFieldError } from './types';

export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'cancelled' | 'unknown';

/**
 * The single error type every API call rejects with.
 * UI code maps it to user-facing copy; it never inspects Axios internals.
 */
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  /** HTTP status code, present when kind === 'http'. */
  readonly status: number | undefined;
  /** Message supplied by the server, if any. Not guaranteed to be user-friendly. */
  readonly serverMessage: string | undefined;
  /** Field-level validation errors keyed by field path. */
  readonly fieldErrors: Readonly<Record<string, string>>;

  constructor(params: {
    kind: ApiErrorKind;
    message: string;
    status?: number;
    serverMessage?: string;
    fieldErrors?: Record<string, string>;
    cause?: unknown;
  }) {
    super(params.message, { cause: params.cause });
    this.name = 'ApiError';
    this.kind = params.kind;
    this.status = params.status;
    this.serverMessage = params.serverMessage;
    this.fieldErrors = params.fieldErrors ?? {};
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isFieldError(value: unknown): value is ApiFieldError {
  return isRecord(value) && typeof value.path === 'string' && typeof value.message === 'string';
}

function readErrorBody(data: unknown): Partial<ApiErrorBody> {
  if (!isRecord(data)) return {};
  return {
    message: typeof data.message === 'string' ? data.message : undefined,
    errors: Array.isArray(data.errors) ? data.errors.filter(isFieldError) : undefined,
  };
}

function toFieldErrorMap(errors: ApiFieldError[] | undefined): Record<string, string> {
  const map: Record<string, string> = {};
  for (const { path, message } of errors ?? []) {
    map[path] ??= message;
  }
  return map;
}

/** Converts anything thrown by Axios (or our own code) into an ApiError. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (isAxiosError(error)) {
    if (error.code === 'ERR_CANCELED') {
      return new ApiError({ kind: 'cancelled', message: 'Request was cancelled.', cause: error });
    }
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError({ kind: 'timeout', message: 'Request timed out.', cause: error });
    }
    if (error.response) {
      const body = readErrorBody(error.response.data);
      return new ApiError({
        kind: 'http',
        status: error.response.status,
        message: body.message ?? `Request failed with status ${error.response.status}.`,
        serverMessage: body.message,
        fieldErrors: toFieldErrorMap(body.errors),
        cause: error,
      });
    }
    // A request was sent but no response arrived: offline, DNS, CORS, TLS, etc.
    return new ApiError({ kind: 'network', message: 'Network error.', cause: error });
  }

  return new ApiError({
    kind: 'unknown',
    message: error instanceof Error ? error.message : 'Unexpected error.',
    cause: error,
  });
}
