import { Building2, Store, UserRound } from 'lucide-react';

import { InfoCard } from '@/components/info-card';
import { useAuthStore } from '@/features/auth';
import { formatDate } from '@/lib/format';

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

/** The signed-in employee, from the session established at login. */
export function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  if (!user) return null;

  const displayName = user.nameEn || user.username;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <span
          className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary"
          aria-hidden="true"
        >
          {getInitials(displayName)}
        </span>
        <div className="space-y-0.5">
          <h1 className="text-2xl font-semibold tracking-tight">{displayName}</h1>
          <p className="text-muted-foreground">@{user.username}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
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
        <div className="space-y-4">
          <InfoCard
            title="Tenant"
            icon={Building2}
            items={[
              { label: 'Name (EN)', value: user.tenant.nameEn },
              { label: 'Code', value: user.tenant.code },
            ]}
          />
          <InfoCard
            title="Branch"
            icon={Store}
            items={[
              { label: 'Name (EN)', value: user.branch.nameEn },
              { label: 'Code', value: user.branch.code },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
