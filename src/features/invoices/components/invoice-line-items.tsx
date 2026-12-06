import { ChevronRight } from 'lucide-react';
import { Fragment, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatAmount, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

import type { InvoiceLineItem, InvoiceTaxableItem } from '../types';

function Value({ value, className }: { value: string | null; className?: string }) {
  return value ? <span className={className}>{value}</span> : <span className="text-muted-foreground">—</span>;
}

function DetailList({ items }: { items: [label: string, value: string | null][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="truncate" title={value ?? undefined}>
            <Value value={value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function TaxesTable({ taxes, currency }: { taxes: InvoiceTaxableItem[]; currency: string | null }) {
  if (taxes.length === 0) return <p className="text-sm text-muted-foreground">No taxes on this line.</p>;
  return (
    <div className="overflow-x-auto rounded-lg border bg-background">
      <table className="w-full text-sm">
        <thead className="text-xs text-muted-foreground">
          <tr className="border-b">
            <th className="px-3 py-2 text-left font-medium">Tax type</th>
            <th className="px-3 py-2 text-left font-medium">Subtype</th>
            <th className="px-3 py-2 text-right font-medium">Rate</th>
            <th className="px-3 py-2 text-left font-medium">Rate type</th>
            <th className="px-3 py-2 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {taxes.map((tax, index) => (
            <tr key={tax.id ?? index} className="border-b last:border-0">
              <td className="px-3 py-2"><Value value={tax.taxType} /></td>
              <td className="px-3 py-2"><Value value={tax.taxSubType} /></td>
              <td className="px-3 py-2 text-right tabular-nums"><Value value={formatNumber(tax.taxRate)} /></td>
              <td className="px-3 py-2"><Value value={tax.rateType} /></td>
              <td className="px-3 py-2 text-right tabular-nums"><Value value={formatAmount(tax.taxAmount, currency)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const COLUMN_COUNT = 9;

export function InvoiceLineItems({ items, currency }: { items: InvoiceLineItem[]; currency: string | null }) {
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(() => new Set());

  const toggle = (index: number) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  if (items.length === 0) {
    return <p className="px-4 py-8 text-center text-sm text-muted-foreground">This invoice has no line items.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-10"><span className="sr-only">Details</span></TableHead>
          <TableHead>Item</TableHead>
          <TableHead>Unit</TableHead>
          <TableHead className="text-right">Qty</TableHead>
          <TableHead className="text-right">Unit price</TableHead>
          <TableHead className="text-right">Unit price incl. tax</TableHead>
          <TableHead className="text-right">Net sale</TableHead>
          <TableHead className="text-right">Total</TableHead>
          <TableHead className="text-right">Returned</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item, index) => {
          const isOpen = expanded.has(index);
          const detailsId = `line-item-${index}-details`;
          return (
            <Fragment key={item.id ?? index}>
              <TableRow data-state={isOpen ? 'selected' : undefined}>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-expanded={isOpen}
                    aria-controls={detailsId}
                    aria-label={`${isOpen ? 'Hide' : 'Show'} details and taxes for ${item.name ?? `line ${index + 1}`}`}
                    onClick={() => {
                      toggle(index);
                    }}
                  >
                    <ChevronRight className={cn('transition-transform', isOpen && 'rotate-90')} aria-hidden="true" />
                  </Button>
                </TableCell>
                <TableCell className="max-w-64">
                  <span className="block truncate font-medium" title={item.name ?? undefined}>
                    <Value value={item.name} />
                  </span>
                  {item.code && <span className="block font-mono text-xs text-muted-foreground">{item.code}</span>}
                </TableCell>
                <TableCell><Value value={item.unitType} /></TableCell>
                <TableCell className="text-right tabular-nums"><Value value={formatNumber(item.quantity)} /></TableCell>
                <TableCell className="text-right tabular-nums"><Value value={formatAmount(item.unitPrice, currency)} /></TableCell>
                <TableCell className="text-right tabular-nums"><Value value={formatAmount(item.unitPriceWithTax, currency)} /></TableCell>
                <TableCell className="text-right tabular-nums"><Value value={formatAmount(item.netSale, currency)} /></TableCell>
                <TableCell className="text-right font-medium tabular-nums"><Value value={formatAmount(item.total, currency)} /></TableCell>
                <TableCell className="text-right tabular-nums"><Value value={formatNumber(item.returnQty)} /></TableCell>
              </TableRow>
              {isOpen && (
                <TableRow id={detailsId} className="bg-muted/30 hover:bg-muted/30">
                  <TableCell colSpan={COLUMN_COUNT} className="space-y-4 px-4 py-4 whitespace-normal">
                    <DetailList
                      items={[
                        ['Line ID', item.id],
                        ['Item ID', item.itemId],
                        ['Item line ID', item.itemLineId],
                        ['Item type', item.itemType],
                        ['Tax code', item.taxCode],
                        ['Total sale', formatAmount(item.totalSale, currency)],
                        ['Description', item.description],
                      ]}
                    />
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground uppercase">Taxes</p>
                      <TaxesTable taxes={item.taxableItems} currency={currency} />
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </Fragment>
          );
        })}
      </TableBody>
    </Table>
  );
}
