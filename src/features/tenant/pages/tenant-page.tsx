import { AlertCircle, RefreshCw } from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

import { TenantForm } from '../components/tenant-form';
import { TenantSummaryCard } from '../components/tenant-summary-card';
import { useTenant } from '../hooks/use-tenant';
import { getTenantLoadErrorMessage } from '../lib/tenant-errors';

function TenantPageSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]" role="status" aria-label="Loading tenant">
      <Skeleton className="h-72 rounded-xl" />
      <div className="space-y-4">
        <Skeleton className="h-56 rounded-xl" />
        <Skeleton className="h-56 rounded-xl" />
      </div>
    </div>
  );
}

export function TenantPage() {
  const tenantQuery = useTenant();

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Tenant settings</h1>
        <p className="text-muted-foreground">View your organization&apos;s details and manage branding, contact and API credentials.</p>
      </div>

      {tenantQuery.isPending && <TenantPageSkeleton />}

      {tenantQuery.isError && (
        <Alert variant="destructive">
          <AlertCircle aria-hidden="true" />
          <AlertTitle>Couldn&apos;t load tenant settings</AlertTitle>
          <AlertDescription className="space-y-3">
            <p>{getTenantLoadErrorMessage(tenantQuery.error)}</p>
            <Button variant="outline" size="sm" onClick={() => void tenantQuery.refetch()} disabled={tenantQuery.isFetching}>
              <RefreshCw className={tenantQuery.isFetching ? 'animate-spin' : undefined} aria-hidden="true" />
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {tenantQuery.isSuccess && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <TenantSummaryCard tenant={tenantQuery.data} />
          {/* key: a different tenant (e.g. after re-login) starts a fresh form. */}
          <TenantForm key={String(tenantQuery.data.id)} tenant={tenantQuery.data} />
        </div>
      )}
    </div>
  );
}
