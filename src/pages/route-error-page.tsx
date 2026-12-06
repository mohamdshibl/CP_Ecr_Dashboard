import { AlertTriangle, RefreshCw } from 'lucide-react';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

import { Button } from '@/components/ui/button';

/** Shown instead of the router's developer screen when a route throws. */
export function RouteErrorPage() {
  const error = useRouteError();
  const detail = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : null;

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center">
      <AlertTriangle className="size-10 text-destructive" aria-hidden="true" />
      <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="max-w-md text-muted-foreground">
        This page could not be displayed. Try reloading; if the problem continues, contact support.
      </p>
      {import.meta.env.DEV && detail && (
        <pre className="max-w-xl overflow-x-auto rounded-lg bg-muted px-3 py-2 text-left text-xs text-muted-foreground">
          {detail}
        </pre>
      )}
      <div className="flex gap-2">
        <Button
          onClick={() => {
            window.location.reload();
          }}
        >
          <RefreshCw aria-hidden="true" />
          Reload
        </Button>
        <Button variant="outline" asChild>
          <Link to="/">Go to dashboard</Link>
        </Button>
      </div>
    </main>
  );
}
