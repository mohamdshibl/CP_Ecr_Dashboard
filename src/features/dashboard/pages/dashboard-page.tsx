import { Building2, LayoutDashboard, Store, UserRound } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { useAuthStore } from '@/features/auth';

import { InfoCard } from '../components/info-card';

function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? iso
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  if (!user) return null;

  const { tenant, branch } = user;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome, {user.nameEn || user.username}</h1>
        <p className="text-muted-foreground">
          {tenant.nameEn} · {branch.nameEn}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <InfoCard
          title="Employee"
          icon={UserRound}
          items={[
            { label: 'Name (EN)', value: user.nameEn },
            { label: 'Name (AR)', value: user.nameAr, lang: 'ar' },
            { label: 'Username', value: user.username },
            { label: 'Email', value: user.email },
            { label: 'Phone', value: user.phone },
            { label: 'Activated', value: formatDate(user.activatedAt) },
          ]}
        />
        <InfoCard
          title="Tenant"
          icon={Building2}
          items={[
            { label: 'Name (EN)', value: tenant.nameEn },
            { label: 'Name (AR)', value: tenant.nameAr, lang: 'ar' },
            { label: 'Code', value: tenant.code },
            { label: 'RIN', value: tenant.rin },
          ]}
        />
        <InfoCard
          title="Branch"
          icon={Store}
          items={[
            { label: 'Name (EN)', value: branch.nameEn },
            { label: 'Name (AR)', value: branch.nameAr, lang: 'ar' },
            { label: 'Code', value: branch.code },
            { label: 'RIN', value: branch.rin },
            { label: 'Terminal ID', value: branch.terminalId },
            { label: 'Device serial', value: branch.deviceSerialNumber },
            { label: 'Address', value: branch.address },
          ]}
        />
      </div>

      <Card className="border border-dashed bg-transparent shadow-none ring-0">
        <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
          <LayoutDashboard className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="font-medium">Dashboard modules are coming soon</p>
          <p className="max-w-md text-sm text-muted-foreground">
            This is a placeholder. Reports and management screens will appear here as they are built.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
