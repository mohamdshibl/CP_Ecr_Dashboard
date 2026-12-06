export const INVOICE_STATUSES = ['NEW', 'INPROGRESS', 'VALID', 'INVALID', 'CANCELLED'] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const INVOICE_TYPES = ['REGULAR', 'RETURN'] as const;
export type InvoiceType = (typeof INVOICE_TYPES)[number];

/*
 * Every text field below is normalized to `string | null` and every numeric
 * field to `number | null` when the response is parsed (see parse-invoice.ts):
 * the API may omit fields, send null, or serialize decimals as strings.
 * `status`/`type` stay `string` so an unexpected value is shown, not dropped.
 */

export interface InvoiceBranchRef {
  id: string | null;
  code: string | null;
  nameAr: string | null;
  nameEn: string | null;
}

export interface InvoiceBuyer {
  id: string | null;
  name: string | null;
  taxId: string | null;
  type: string | null;
  phone: string | null;
}

export interface InvoicePayment {
  id: string | null;
  type: string | null;
  currency: string | null;
  exchangeRate: number | null;
  cardHolder: string | null;
  reference: string | null;
  authCode: string | null;
  cardNo: string | null;
}

export interface InvoiceCreatedBy {
  id: string | null;
  code: string | null;
  nameAr: string | null;
  nameEn: string | null;
}

/** One row of GET /invoices. */
export interface InvoiceSummary {
  id: string;
  invoiceNumber: string | null;
  uuid: string | null;
  type: string | null;
  status: string | null;
  issuedAt: string | null;
  totalAmount: number | null;
  totalAfterTax: number | null;
  branch: InvoiceBranchRef | null;
  buyer: InvoiceBuyer | null;
  payment: InvoicePayment | null;
  createdBy: InvoiceCreatedBy | null;
  /** `_count.items` */
  itemCount: number | null;
}

export interface InvoiceTaxableItem {
  id: string | null;
  taxType: string | null;
  taxSubType: string | null;
  taxRate: number | null;
  taxAmount: number | null;
  rateType: string | null;
}

export interface InvoiceLineItem {
  id: string | null;
  itemId: string | null;
  code: string | null;
  taxCode: string | null;
  itemType: string | null;
  itemLineId: string | null;
  name: string | null;
  description: string | null;
  unitType: string | null;
  unitPrice: number | null;
  unitPriceWithTax: number | null;
  quantity: number | null;
  total: number | null;
  totalSale: number | null;
  netSale: number | null;
  returnQty: number | null;
  taxableItems: InvoiceTaxableItem[];
}

/** GET /invoices/{id} */
export interface InvoiceDetail extends InvoiceSummary {
  branchId: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  previousUuid: string | null;
  referenceUuid: string | null;
  referenceOldUuid: string | null;
  originalInvoiceId: string | null;
  items: InvoiceLineItem[];
}

export interface InvoicePage {
  invoices: InvoiceSummary[];
  total: number;
  page: number;
  limit: number;
}

/** Query parameters of GET /invoices. Optional filters are omitted when unset. */
export interface InvoiceFilters {
  page: number;
  limit: number;
  search?: string;
  status?: InvoiceStatus;
  type?: InvoiceType;
  branchId?: string;
}
