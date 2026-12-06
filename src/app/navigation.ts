import { ReceiptText, Settings } from 'lucide-react';

import { ROUTES } from '@/config/routes';
import type { NavItem } from '@/features/dashboard';

export const NAV_ITEMS: NavItem[] = [
  { to: ROUTES.invoices, label: 'Invoices', icon: ReceiptText },
  { to: ROUTES.settings, label: 'Settings', icon: Settings },
];
