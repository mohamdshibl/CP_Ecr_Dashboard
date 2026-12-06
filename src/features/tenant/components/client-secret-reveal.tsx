import { AlertCircle, Check, Copy, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTenantClientSecret } from '@/features/client-secrets';
import { getApiErrorMessage } from '@/lib/api';

const MASK = '••••••••••••••••';

interface ClientSecretRevealProps {
  id: string;
  disabled?: boolean;
}

/**
 * Shows the current client secret masked. Revealing mounts a child that
 * fetches GET /tenant/client-secret; hiding unmounts it, and because the query
 * uses gcTime 0 the secret is evicted from memory right away.
 */
export function ClientSecretReveal({ id, disabled = false }: ClientSecretRevealProps) {
  const [revealed, setRevealed] = useState(false);

  if (revealed) {
    return (
      <RevealedClientSecret
        id={id}
        onHide={() => {
          setRevealed(false);
        }}
      />
    );
  }

  return (
    <div className="flex gap-2">
      <Input id={id} readOnly value={MASK} aria-label="Current client secret (hidden)" className="h-10 font-mono" tabIndex={-1} />
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-10"
        disabled={disabled}
        onClick={() => {
          setRevealed(true);
        }}
      >
        <Eye aria-hidden="true" />
        Reveal
      </Button>
    </div>
  );
}

function RevealedClientSecret({ id, onHide }: { id: string; onHide: () => void }) {
  const secretQuery = useTenantClientSecret({ enabled: true });
  const [copied, setCopied] = useState(false);

  const hideButton = (
    <Button type="button" variant="outline" size="lg" className="h-10" onClick={onHide}>
      <EyeOff aria-hidden="true" />
      Hide
    </Button>
  );

  if (secretQuery.isPending) {
    return (
      <div className="flex gap-2">
        <div className="flex h-10 flex-1 items-center gap-2 rounded-lg border px-3 text-sm text-muted-foreground" role="status">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Loading client secret…
        </div>
        {hideButton}
      </div>
    );
  }

  if (secretQuery.isError) {
    return (
      <div className="space-y-2">
        <p className="flex items-center gap-2 text-sm text-destructive" role="alert">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          {getApiErrorMessage(secretQuery.error, {
            forbidden: 'You do not have permission to view the client secret.',
            notFound: 'No client secret is available for this tenant.',
          })}
        </p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => void secretQuery.refetch()}>
            Try again
          </Button>
          <Button type="button" variant="ghost" onClick={onHide}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(secretQuery.data);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex gap-2">
      <Input
        id={id}
        readOnly
        value={secretQuery.data}
        aria-label="Current client secret"
        className="h-10 font-mono"
        autoComplete="off"
        spellCheck={false}
        onFocus={(event) => {
          event.currentTarget.select();
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="icon-lg"
        className="size-10"
        onClick={() => void copy()}
        aria-label={copied ? 'Copied' : 'Copy client secret'}
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      </Button>
      {hideButton}
    </div>
  );
}
