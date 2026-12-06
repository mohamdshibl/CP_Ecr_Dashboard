import {
  isRecord,
  readRecord,
  toId,
  toNumber,
  toText,
  type UnknownRecord,
} from '@/lib/normalize';

import type {
  InvoiceBranchRef,
  InvoiceBuyer,
  InvoiceCreatedBy,
  InvoiceDetail,
  InvoiceLineItem,
  InvoicePage,
  InvoicePayment,
  InvoiceSummary,
  InvoiceTaxableItem,
} from '../types';

function parseBranch(raw: UnknownRecord | null): InvoiceBranchRef | null {
  if (!raw) return null;
  return { id: toId(raw.id), code: toText(raw.code), nameAr: toText(raw.nameAr), nameEn: toText(raw.nameEn) };
}

function parseBuyer(raw: UnknownRecord | null): InvoiceBuyer | null {
  if (!raw) return null;
  return {
    id: toId(raw.id),
    name: toText(raw.name),
    taxId: toText(raw.taxId),
    type: toText(raw.type),
    phone: toText(raw.phone),
  };
}

function parsePayment(raw: UnknownRecord | null): InvoicePayment | null {
  if (!raw) return null;
  return {
    id: toId(raw.id),
    type: toText(raw.type),
    currency: toText(raw.currency),
    exchangeRate: toNumber(raw.exchangeRate),
    cardHolder: toText(raw.cardHolder),
    reference: toText(raw.reference),
    authCode: toText(raw.authCode),
    cardNo: toText(raw.cardNo),
  };
}

function parseCreatedBy(raw: UnknownRecord | null): InvoiceCreatedBy | null {
  if (!raw) return null;
  return { id: toId(raw.id), code: toText(raw.code), nameAr: toText(raw.nameAr), nameEn: toText(raw.nameEn) };
}

function parseTaxableItem(raw: UnknownRecord): InvoiceTaxableItem {
  return {
    id: toId(raw.id),
    taxType: toText(raw.taxType),
    taxSubType: toText(raw.taxSubType),
    taxRate: toNumber(raw.taxRate),
    taxAmount: toNumber(raw.taxAmount),
    rateType: toText(raw.rateType),
  };
}

function records(value: unknown): UnknownRecord[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function parseLineItem(raw: UnknownRecord): InvoiceLineItem {
  return {
    id: toId(raw.id),
    itemId: toText(raw.itemId),
    code: toText(raw.code),
    taxCode: toText(raw.taxCode),
    itemType: toText(raw.itemType),
    itemLineId: toText(raw.itemLineId),
    name: toText(raw.name),
    description: toText(raw.description),
    unitType: toText(raw.unitType),
    unitPrice: toNumber(raw.unitPrice),
    unitPriceWithTax: toNumber(raw.unitPriceWithTax),
    quantity: toNumber(raw.quantity),
    total: toNumber(raw.total),
    totalSale: toNumber(raw.totalSale),
    netSale: toNumber(raw.netSale),
    returnQty: toNumber(raw.returnQty),
    taxableItems: records(raw.taxableItems).map(parseTaxableItem),
  };
}

function parseSummary(raw: UnknownRecord): InvoiceSummary | null {
  const id = toId(raw.id);
  if (!id) return null;
  const counts = readRecord(raw, '_count');
  return {
    id,
    invoiceNumber: toText(raw.invoiceNumber),
    uuid: toText(raw.uuid),
    type: toText(raw.type),
    status: toText(raw.status),
    issuedAt: toText(raw.issuedAt),
    totalAmount: toNumber(raw.totalAmount),
    totalAfterTax: toNumber(raw.totalAfterTax),
    branch: parseBranch(readRecord(raw, 'branch')),
    buyer: parseBuyer(readRecord(raw, 'buyer')),
    payment: parsePayment(readRecord(raw, 'payment')),
    createdBy: parseCreatedBy(readRecord(raw, 'createdBy')),
    itemCount: counts ? toNumber(counts.items) : null,
  };
}

function readData(body: unknown): UnknownRecord | null {
  return isRecord(body) && body.success === true ? readRecord(body, 'data') : null;
}

/** `{ success, data: { invoices, total, page, limit } }` → InvoicePage, or null if malformed. */
export function parseInvoicePage(body: unknown): InvoicePage | null {
  const data = readData(body);
  if (!data || !Array.isArray(data.invoices)) return null;
  const invoices = records(data.invoices)
    .map(parseSummary)
    .filter((invoice): invoice is InvoiceSummary => invoice !== null);
  return {
    invoices,
    total: toNumber(data.total) ?? invoices.length,
    page: toNumber(data.page) ?? 1,
    limit: toNumber(data.limit) ?? invoices.length,
  };
}

/** `{ success, data: Invoice }` → InvoiceDetail, or null if malformed. */
export function parseInvoiceDetail(body: unknown): InvoiceDetail | null {
  const data = readData(body);
  const summary = data ? parseSummary(data) : null;
  if (!data || !summary) return null;
  const items = records(data.items).map(parseLineItem);
  return {
    ...summary,
    itemCount: summary.itemCount ?? items.length,
    branchId: toId(data.branchId),
    createdAt: toText(data.createdAt),
    updatedAt: toText(data.updatedAt),
    previousUuid: toText(data.previousUuid),
    referenceUuid: toText(data.referenceUuid),
    referenceOldUuid: toText(data.referenceOldUuid),
    originalInvoiceId: toId(data.originalInvoiceId),
    items,
  };
}
