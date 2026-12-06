import { AlertCircle, ArrowLeft, Building2, CreditCard, FileText, Link2, RefreshCw, UserRound, Users } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';

import { InfoCard } from '@/components/info-card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ROUTES } from '@/config/routes';
import { formatAmount, formatDateTime, formatNumber } from '@/lib/format';

import { InvoiceStatusBadge, InvoiceTypeBadge } from '../components/invoice-badges';
import { InvoiceLineItems } from '../components/invoice-line-items';
import { useInvoice } from '../hooks/use-invoices';
import { getInvoiceDetailErrorMessage } from '../lib/invoice-labels';
import type { InvoiceDetail } from '../types';

function BackButton() {
  const navigate = useNavigate();
  const location = useLocation();
  // 'default' = this is the first page of the session: no in-app history to go back to.
  const hasHistory = location.key !== 'default';

  return hasHistory ? (
    <Button
      variant="ghost"
      className="-ml-2"
      onClick={() => {
        void navigate(-1);
      }}
    >
      <ArrowLeft aria-hidden="true" />
      Back to invoices
    </Button>
  ) : (
    <Button variant="ghost" className="-ml-2" asChild>
      <Link to={ROUTES.invoices}>
        <ArrowLeft aria-hidden="true" />
        All invoices
      </Link>
    </Button>
  );
}

function Totals({ invoice }: { invoice: InvoiceDetail }) {
  const currency = invoice.payment?.currency ?? null;
  const tax =
    invoice.totalAmount !== null && invoice.totalAfterTax !== null ? invoice.totalAfterTax - invoice.totalAmount : null;
  const rows: [string, string | null][] = [
    ['Items', formatNumber(invoice.itemCount)],
    ['Total before tax', formatAmount(invoice.totalAmount, currency)],
    ['Tax', formatAmount(tax, currency)],
  ];

  return (
    <Card>
      <CardContent className="space-y-3">
        <dl className="space-y-2 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="tabular-nums">{value ?? '—'}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-baseline justify-between gap-4 border-t pt-3">
          <span className="font-medium">Total after tax</span>
          <span className="text-2xl font-semibold tabular-nums">
            {formatAmount(invoice.totalAfterTax, currency) ?? '—'}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function InvoiceDetailView({ invoice }: { invoice: InvoiceDetail }) {
  const references: { label: string; value: string | null }[] = [
    { label: 'Previous UUID', value: invoice.previousUuid },
    { label: 'Reference UUID', value: invoice.referenceUuid },
    { label: 'Reference old UUID', value: invoice.referenceOldUuid },
    { label: 'Original invoice', value: invoice.originalInvoiceId },
  ];
  const hasReferences = references.some((reference) => reference.value);
  const { branch, buyer, payment, createdBy } = invoice;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Invoice {invoice.invoiceNumber ?? invoice.id}</h1>
            <InvoiceTypeBadge type={invoice.type} />
            <InvoiceStatusBadge status={invoice.status} />
          </div>
          <p className="text-muted-foreground">Issued {formatDateTime(invoice.issuedAt) ?? '—'}</p>
          {invoice.uuid && <p className="font-mono text-xs break-all text-muted-foreground">UUID {invoice.uuid}</p>}
        </div>
        <div className="w-full lg:w-80">
          <Totals invoice={invoice} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InfoCard
          title="Branch"
          icon={Building2}
          items={[
            { label: 'Name (EN)', value: branch?.nameEn },
            { label: 'Name (AR)', value: branch?.nameAr, lang: 'ar' },
            { label: 'Code', value: branch?.code },
            { label: 'ID', value: branch?.id ?? invoice.branchId },
          ]}
        />
        <InfoCard
          title="Buyer"
          icon={Users}
          items={[
            { label: 'Name', value: buyer?.name },
            { label: 'Type', value: buyer?.type },
            { label: 'Tax ID', value: buyer?.taxId },
            { label: 'Phone', value: buyer?.phone },
            { label: 'ID', value: buyer?.id },
          ]}
        />
        <InfoCard
          title="Payment"
          icon={CreditCard}
          items={[
            { label: 'Type', value: payment?.type },
            { label: 'Currency', value: payment?.currency },
            { label: 'Exchange rate', value: formatNumber(payment?.exchangeRate ?? null) },
            { label: 'Card holder', value: payment?.cardHolder },
            { label: 'Card no.', value: payment?.cardNo },
            { label: 'Reference', value: payment?.reference },
            { label: 'Auth code', value: payment?.authCode },
            { label: 'ID', value: payment?.id },
          ]}
        />
        <InfoCard
          title="Created by"
          icon={UserRound}
          items={[
            { label: 'Name (EN)', value: createdBy?.nameEn },
            { label: 'Name (AR)', value: createdBy?.nameAr, lang: 'ar' },
            { label: 'Code', value: createdBy?.code },
            { label: 'ID', value: createdBy?.id },
          ]}
        />
      </div>

      <Card className="gap-0 pb-0">
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Line items ({invoice.items.length})</CardTitle>
        </CardHeader>
        <InvoiceLineItems items={invoice.items} currency={payment?.currency ?? null} />
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <InfoCard
          title="Record"
          icon={FileText}
          items={[
            { label: 'Invoice ID', value: invoice.id },
            { label: 'Branch ID', value: invoice.branchId },
            { label: 'Created', value: formatDateTime(invoice.createdAt) },
            { label: 'Updated', value: formatDateTime(invoice.updatedAt) },
          ]}
        />
        {hasReferences && <InfoCard title="References" icon={Link2} items={references} />}
      </div>
    </div>
  );
}

function InvoiceDetailSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading invoice">
      <div className="flex justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-36 w-80 rounded-xl" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-44 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}

export function InvoiceDetailPage() {
  const { invoiceId = '' } = useParams();
  const invoiceQuery = useInvoice(invoiceId);
  const status = invoiceQuery.error?.status;

  return (
    <div className="space-y-4">
      <BackButton />

      {invoiceQuery.isPending && <InvoiceDetailSkeleton />}

      {invoiceQuery.isError && (
        <Alert variant="destructive">
          <AlertCircle aria-hidden="true" />
          <AlertTitle>{status === 404 ? 'Invoice not found' : 'Couldn\u2019t load this invoice'}</AlertTitle>
          <AlertDescription className="space-y-3">
            <p>{getInvoiceDetailErrorMessage(invoiceQuery.error)}</p>
            <div className="flex gap-2">
              {status !== 404 && status !== 400 && (
                <Button variant="outline" size="sm" onClick={() => void invoiceQuery.refetch()}>
                  <RefreshCw aria-hidden="true" />
                  Try again
                </Button>
              )}
              <Button variant="ghost" size="sm" asChild>
                <Link to={ROUTES.invoices}>Go to invoices</Link>
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {invoiceQuery.isSuccess && <InvoiceDetailView invoice={invoiceQuery.data} />}
    </div>
  );
}
