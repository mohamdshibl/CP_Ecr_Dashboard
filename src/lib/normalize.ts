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
