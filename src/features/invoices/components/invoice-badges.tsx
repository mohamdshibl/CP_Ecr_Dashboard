import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

import { isInvoiceStatus, isInvoiceType, STATUS_CLASSES, STATUS_LABELS, TYPE_LABELS } from '../lib/invoice-labels';

export function InvoiceStatusBadge({ status }: { status: string | null }) {
  if (!status) return <span className="text-muted-foreground">—</span>;
  return (
    <Badge variant="secondary" className={cn('border-transparent', isInvoiceStatus(status) && STATUS_CLASSES[status])}>
      {isInvoiceStatus(status) ? STATUS_LABELS[status] : status}
    </Badge>
  );
}

export function InvoiceTypeBadge({ type }: { type: string | null }) {
  if (!type) return <span className="text-muted-foreground">—</span>;
  return (
    <Badge variant={type === 'RETURN' ? 'outline' : 'ghost'} className={cn(type === 'RETURN' && 'border-amber-500/50 text-amber-700 dark:text-amber-300')}>
      {isInvoiceType(type) ? TYPE_LABELS[type] : type}
    </Badge>
  );
}
