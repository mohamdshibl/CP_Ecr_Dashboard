import type { LucideIcon } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export interface InfoItem {
  label: string;
  value: string | null | undefined;
  /** Arabic values are rendered right-to-left. */
  lang?: 'ar';
}

function isBlank(value: string | null | undefined): value is null | undefined | '' {
  return value === null || value === undefined || value.trim() === '';
}

interface InfoCardProps {
  title: string;
  icon: LucideIcon;
  items: InfoItem[];
}

export function InfoCard({ title, icon: Icon, items }: InfoCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="size-4 text-primary" aria-hidden="true" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-3 text-sm">
          {items.map(({ label, value, lang }) => (
            <div key={label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3">
              <dt className="text-muted-foreground">{label}</dt>
              <dd
                className="truncate font-medium"
                lang={lang}
                dir={lang === 'ar' ? 'rtl' : undefined}
                title={value ?? undefined}
              >
                {isBlank(value) ? <span className="text-muted-foreground">—</span> : value}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
