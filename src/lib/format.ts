/**
 * Display formatting shared by all features. Fixed to en-US so the UI reads
 * consistently (e.g. "Feb 6, 2023") whatever the browser locale is.
 */
const LOCALE = 'en-US';

const dateFormat = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium' });
const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeStyle: 'short' });
const amountFormat = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const numberFormat = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 5 });

function parseDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "Feb 6, 2023". Unparseable input is returned as-is; empty input as null. */
export function formatDate(iso: string | null | undefined): string | null {
  const date = parseDate(iso);
  return date ? dateFormat.format(date) : (iso ?? null);
}

/** "Feb 6, 2023, 3:04 PM". */
export function formatDateTime(iso: string | null | undefined): string | null {
  const date = parseDate(iso);
  return date ? dateTimeFormat.format(date) : (iso ?? null);
}

const currencyFormats = new Map<string, Intl.NumberFormat>();

function getCurrencyFormat(currency: string): Intl.NumberFormat | null {
  const code = currency.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(code)) return null;
  let format = currencyFormats.get(code);
  if (!format) {
    try {
      format = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: code });
    } catch {
      return null;
    }
    currencyFormats.set(code, format);
  }
  return format;
}

/** Money with two decimals, with the currency when a valid ISO code is known. */
export function formatAmount(value: number | null, currency?: string | null): string | null {
  if (value === null) return null;
  const format = currency ? getCurrencyFormat(currency) : null;
  return (format ?? amountFormat).format(value);
}

/** Quantities and rates: up to 5 decimals, no trailing zeros. */
export function formatNumber(value: number | null): string | null {
  return value === null ? null : numberFormat.format(value);
}
