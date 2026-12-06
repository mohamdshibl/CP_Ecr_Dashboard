import { Building2, Lock } from 'lucide-react';

import { InfoCard } from '@/components/info-card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import type { TenantDetails } from '../types';

function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? iso
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

/** Read-only identity of the tenant. Nothing here is sent in PATCH /tenant. */
export function TenantSummaryCard({ tenant }: { tenant: TenantDetails }) {
  return (
    <div className="space-y-4">
      <InfoCard
        title="Organization"
        icon={Building2}
        items={[
          { label: 'Name (EN)', value: tenant.nameEn },
          { label: 'Name (AR)', value: tenant.nameAr, lang: 'ar' },
          { label: 'RIN (tax ID)', value: tenant.rin },
          { label: 'Code', value: tenant.code },
          { label: 'Activated', value: formatDate(tenant.activatedAt) },
        ]}
      />
      <Alert>
        <Lock aria-hidden="true" />
        <AlertTitle>Read-only fields</AlertTitle>
        <AlertDescription>
          The RIN is your tenant&apos;s tax identity and cannot be changed here. RIN, code and activation date are
          managed by the system and are ignored if sent.
        </AlertDescription>
      </Alert>
    </div>
  );
}
