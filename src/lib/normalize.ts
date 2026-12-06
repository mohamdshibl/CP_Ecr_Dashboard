/**
 * Helpers for turning untrusted API JSON into the plain values the UI renders.
 * The API's field types are not formally documented (a "string" may arrive as
 * a number, an address as an object), so values are converted at the boundary
 * instead of trusting declared types deep inside components.
 */

export type UnknownRecord = Record<string, unknown>;

export function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Keys that carry internals rather than human-readable text. */
const NON_DISPLAY_KEY = /^(id|.*Id|.*At|.*Secret|password)$/;

/**
 * Converts any JSON value to display text, or null if there is nothing to show.
 * Objects and arrays (e.g. a structured address) are flattened to a
 * comma-separated list of their readable parts.
 */
export function toText(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return String(value);
  }

  const parts = Array.isArray(value)
    ? value.map(toText)
    : isRecord(value)
      ? Object.entries(value)
          .filter(([key]) => !NON_DISPLAY_KEY.test(key))
          .map(([, nested]) => toText(nested))
      : [];
  const readable = parts.filter((part): part is string => part !== null && part.trim() !== '');
  return readable.length > 0 ? readable.join(', ') : null;
}

/** Like toText, but for fields the UI always expects: missing becomes ''. */
export function toRequiredText(value: unknown): string {
  return toText(value) ?? '';
}

/**
 * Converts a numeric JSON value to a number, or null. Accepts numeric strings
 * because decimal columns (money, quantities) are commonly serialized as text.
 */
export function toNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

/** Identifier as a string (ids may arrive as numbers or strings), or null. */
export function toId(value: unknown): string | null {
  if (typeof value === 'string' && value !== '') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return null;
}

/** The record at `key`, or null if it is missing or not an object. */
export function readRecord(source: UnknownRecord, key: string): UnknownRecord | null {
  const value = source[key];
  return isRecord(value) ? value : null;
}
