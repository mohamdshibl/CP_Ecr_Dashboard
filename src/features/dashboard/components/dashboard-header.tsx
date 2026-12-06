import { AppLogo } from '@/components/brand/app-logo';
import type { AuthUser } from '@/features/auth';

import type { NavItem } from '../types';
import { DashboardNav } from './dashboard-nav';
import { UserMenu } from './user-menu';

interface DashboardHeaderProps {
  user: AuthUser;
  navItems: NavItem[];
  onLogout: () => void;
}

export function DashboardHeader({ user, navItems, onLogout }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <AppLogo />
        <UserMenu user={user} onLogout={onLogout} />
      </div>
      <DashboardNav items={navItems} />
    </header>
  );
}
