import { Info, ShieldCheck } from 'lucide-react';

import { AppLogo } from '@/components/brand/app-logo';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import { LoginForm } from '../components/login-form';
import { useAuthStore } from '../store/auth-store';
import type { SessionEndReason } from '../types';

const END_REASON_MESSAGES: Record<SessionEndReason, string> = {
  expired: 'Your session has expired. Please sign in again.',
  logout: 'You have been signed out.',
};

export function LoginPage() {
  const endReason = useAuthStore((state) => state.endReason);

  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(currentColor_1px,transparent_1px),linear-gradient(90deg,currentColor_1px,transparent_1px)] [background-size:32px_32px]"
          aria-hidden="true"
        />
        <AppLogo inverted className="relative" />
        <div className="relative max-w-md space-y-3">
          <h2 className="text-3xl font-semibold tracking-tight text-balance">
            Manage your point-of-sale operations in one place.
          </h2>
          <p className="text-primary-foreground/75">
            Sign in with the employee account issued by your organization.
          </p>
        </div>
        <p className="relative flex items-center gap-2 text-sm text-primary-foreground/70">
          <ShieldCheck className="size-4" aria-hidden="true" />
          Authorized personnel only. Activity may be monitored.
        </p>
      </aside>

      <main className="flex flex-col items-center justify-center bg-muted/40 px-4 py-10 sm:px-6">
        <div className="w-full max-w-sm space-y-6">
          <AppLogo className="justify-center lg:hidden" />

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>
                <h1 className="text-xl font-semibold tracking-tight">Sign in</h1>
              </CardTitle>
              <CardDescription>Enter your username and password to access the dashboard.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {endReason && (
                <Alert role="status">
                  <Info aria-hidden="true" />
                  <AlertDescription>{END_REASON_MESSAGES[endReason]}</AlertDescription>
                </Alert>
              )}
              <LoginForm />
            </CardContent>
          </Card>

          <p className="text-center text-xs text-muted-foreground">
            Having trouble signing in? Contact your system administrator.
          </p>
        </div>
      </main>
    </div>
  );
}
