import { Building2, LayoutDashboard } from 'lucide-react';

import type { NavItem } from '@/features/dashboard';
import { DEFAULT_AUTHENTICATED_PATH } from '@/features/auth';
import { TENANT_PATH } from '@/features/tenant';

export const NAV_ITEMS: NavItem[] = [
  { to: DEFAULT_AUTHENTICATED_PATH, label: 'Overview', icon: LayoutDashboard },
  { to: TENANT_PATH, label: 'Tenant', icon: Building2 },
];
