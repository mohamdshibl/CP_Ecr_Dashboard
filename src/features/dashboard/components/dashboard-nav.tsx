import { NavLink } from 'react-router';

import { cn } from '@/lib/utils';

import type { NavItem } from '../types';

export function DashboardNav({ items }: { items: NavItem[] }) {
  return (
    <nav aria-label="Main" className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={false}
          className={({ isActive }) =>
            cn(
              '-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
              isActive
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )
          }
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
