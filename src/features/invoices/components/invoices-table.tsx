import { Link } from 'react-router';

import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ROUTES } from '@/config/routes';
import { formatAmount, formatDateTime, formatNumber } from '@/lib/format';

import type { InvoiceSummary } from '../types';
import { InvoiceStatusBadge, InvoiceTypeBadge } from './invoice-badges';

const COLUMNS = [
  'Invoice',
  'Issued',
  'Type',
  'Status',
  'Branch',
  'Buyer',
  'Payment',
  'Created by',
  'Items',
  'Total',
  'After tax',
] as const;

const NUMERIC = new Set<string>(['Items', 'Total', 'After tax']);

function Dash() {
  return <span className="text-muted-foreground">—</span>;
}

function Text({ value }: { value: string | null }) {
  return value ? <>{value}</> : <Dash />;
}

export function InvoicesTableSkeleton({ rows }: { rows: number }) {
  return (
    <div className="space-y-2 p-4" role="status" aria-label="Loading invoices">
      {Array.from({ length: Math.min(rows, 10) }, (_, index) => (
        <Skeleton key={index} className="h-9 w-full" />
      ))}
    </div>
  );
}

export function InvoicesTable({ invoices }: { invoices: InvoiceSummary[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {COLUMNS.map((column) => (
            <TableHead key={column} className={NUMERIC.has(column) ? 'text-right' : undefined}>
              {column}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => {
          const currency = invoice.payment?.currency;
          return (
            <TableRow key={invoice.id} className="relative">
              <TableCell>
                {/* The link covers the whole row (after:inset-0) so any cell opens the invoice. */}
                <Link
                  to={ROUTES.invoice(invoice.id)}
                  className="font-medium text-primary outline-none after:absolute after:inset-0 hover:underline focus-visible:underline"
                >
                  {invoice.invoiceNumber ?? invoice.id}
                </Link>
                {invoice.uuid && (
                  <span className="block max-w-40 truncate font-mono text-xs text-muted-foreground" title={invoice.uuid}>
                    {invoice.uuid}
                  </span>
                )}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <Text value={formatDateTime(invoice.issuedAt)} />
              </TableCell>
              <TableCell>
                <InvoiceTypeBadge type={invoice.type} />
              </TableCell>
              <TableCell>
                <InvoiceStatusBadge status={invoice.status} />
              </TableCell>
              <TableCell>
                <Text value={invoice.branch?.nameEn ?? invoice.branch?.code ?? null} />
              </TableCell>
              <TableCell className="max-w-40 truncate">
                <Text value={invoice.buyer?.name ?? null} />
              </TableCell>
              <TableCell>
                <Text value={invoice.payment?.type ?? null} />
              </TableCell>
              <TableCell>
                <Text value={invoice.createdBy?.nameEn ?? invoice.createdBy?.code ?? null} />
              </TableCell>
              <TableCell className="text-right tabular-nums">
                <Text value={formatNumber(invoice.itemCount)} />
              </TableCell>
              <TableCell className="text-right tabular-nums whitespace-nowrap">
                <Text value={formatAmount(invoice.totalAmount, currency)} />
              </TableCell>
              <TableCell className="text-right font-medium tabular-nums whitespace-nowrap">
                <Text value={formatAmount(invoice.totalAfterTax, currency)} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
