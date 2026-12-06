import { LogOut } from 'lucide-react';

import { AppLogo } from '@/components/brand/app-logo';
import { Button } from '@/components/ui/button';
import type { AuthUser } from '@/features/auth';

import type { NavItem } from '../types';
import { DashboardNav } from './dashboard-nav';

interface DashboardHeaderProps {
  user: AuthUser;
  navItems: NavItem[];
  onLogout: () => void;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function DashboardHeader({ user, navItems, onLogout }: DashboardHeaderProps) {
  const displayName = user.nameEn || user.username;

  return (
    <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <AppLogo />
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium leading-tight">{displayName}</p>
            <p className="text-xs text-muted-foreground">{user.tenant.nameEn}</p>
          </div>
          <span
            className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
            aria-hidden="true"
          >
            {getInitials(displayName)}
          </span>
          <Button variant="destructive" size="lg" onClick={onLogout}>
            <LogOut aria-hidden="true" />
            <span>Sign out</span>
          </Button>
        </div>
      </div>
      <DashboardNav items={navItems} />
    </header>
  );
}
