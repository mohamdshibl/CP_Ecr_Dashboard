import { Receipt } from 'lucide-react';

import { cn } from '@/lib/utils';

interface AppLogoProps {
  className?: string;
  /** Use on dark/primary backgrounds. */
  inverted?: boolean;
}

export function AppLogo({ className, inverted = false }: AppLogoProps) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <span
        className={cn(
          'flex size-9 items-center justify-center rounded-lg',
          inverted ? 'bg-primary-foreground/15 text-primary-foreground' : 'bg-primary text-primary-foreground',
        )}
        aria-hidden="true"
      >
        <Receipt className="size-5" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-base font-semibold tracking-tight">ECR Dashboard</span>
        <span className={cn('text-xs', inverted ? 'text-primary-foreground/70' : 'text-muted-foreground')}>
          Electronic Cash Register
        </span>
      </span>
    </div>
  );
}
