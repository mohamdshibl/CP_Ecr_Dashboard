import { AlertCircle, FileSearch, Loader2, RefreshCw } from 'lucide-react';
import { useSearchParams } from 'react-router';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useTenantBranches } from '@/features/tenant';

import { InvoiceFiltersBar } from '../components/invoice-filters-bar';
import { InvoicesPagination } from '../components/invoices-pagination';
import { InvoicesTable, InvoicesTableSkeleton } from '../components/invoices-table';
import { useInvoices } from '../hooks/use-invoices';
import { DEFAULT_PAGE, hasActiveFilters, parseInvoiceFilters, toInvoiceSearchParams } from '../lib/invoice-filters';
import { getInvoiceListErrorMessage } from '../lib/invoice-labels';
import type { InvoiceFilters } from '../types';

export function InvoicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = parseInvoiceFilters(searchParams);
  const invoicesQuery = useInvoices(filters);
  // Branch filter options; if the tenant can't be loaded the filter is just hidden.
  const branches = useTenantBranches().data ?? [];

  const setFilters = (next: InvoiceFilters) => {
    setSearchParams(toInvoiceSearchParams(next));
  };
  /** Any filter change goes back to the first page. */
  const updateFilters = (patch: Partial<Omit<InvoiceFilters, 'page' | 'limit'>>) => {
    setFilters({ ...filters, ...patch, page: DEFAULT_PAGE });
  };
  const resetFilters = () => {
    setFilters({ page: DEFAULT_PAGE, limit: filters.limit });
  };

  const data = invoicesQuery.data;
  const filtered = hasActiveFilters(filters);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Invoices</h1>
          <p className="text-muted-foreground">Receipts issued across your branches.</p>
        </div>
        {invoicesQuery.isFetching && !invoicesQuery.isPending && (
          <span className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Updating…
          </span>
        )}
      </div>

      <InvoiceFiltersBar
        filters={filters}
        branches={branches}
        onChange={updateFilters}
        onReset={resetFilters}
        canReset={filtered}
      />

      {invoicesQuery.isError && !data ? (
        <Alert variant="destructive">
          <AlertCircle aria-hidden="true" />
          <AlertTitle>Couldn&apos;t load invoices</AlertTitle>
          <AlertDescription className="space-y-3">
            <p>{getInvoiceListErrorMessage(invoicesQuery.error)}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => void invoicesQuery.refetch()}>
                <RefreshCw aria-hidden="true" />
                Try again
              </Button>
              {filtered && (
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  Reset filters
                </Button>
              )}
            </div>
          </AlertDescription>
        </Alert>
      ) : (
        <Card className="gap-0 py-0">
          {invoicesQuery.isPending ? (
            <InvoicesTableSkeleton rows={filters.limit} />
          ) : data && data.invoices.length > 0 ? (
            <div aria-busy={invoicesQuery.isFetching} className={invoicesQuery.isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}>
              <InvoicesTable invoices={data.invoices} />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 px-4 py-16 text-center">
              <FileSearch className="size-8 text-muted-foreground" aria-hidden="true" />
              <p className="font-medium">{filtered ? 'No invoices match your filters' : 'No invoices yet'}</p>
              <p className="text-sm text-muted-foreground">
                {filtered ? 'Try a different search or reset the filters.' : 'Invoices issued by your branches will appear here.'}
              </p>
              {filtered && (
                <Button variant="outline" size="sm" className="mt-2" onClick={resetFilters}>
                  Reset filters
                </Button>
              )}
            </div>
          )}
        </Card>
      )}

      {data && data.total > 0 && (
        <InvoicesPagination
          page={filters.page}
          limit={filters.limit}
          total={data.total}
          disabled={invoicesQuery.isFetching}
          onPageChange={(page) => {
            setFilters({ ...filters, page });
          }}
          onLimitChange={(limit) => {
            setFilters({ ...filters, limit, page: DEFAULT_PAGE });
          }}
        />
      )}
    </div>
  );
}
