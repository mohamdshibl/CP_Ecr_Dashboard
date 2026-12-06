import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, ImageIcon, KeyRound, Loader2, Mail } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { PasswordInput } from '@/components/password-input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';

import { useUpdateTenant } from '../hooks/use-tenant';
import { getTenantFieldErrors, getTenantUpdateErrorMessage } from '../lib/tenant-errors';
import {
  buildTenantPatch,
  isEmptyPatch,
  tenantFormSchema,
  toTenantFormValues,
  type TenantFormInput,
  type TenantFormValues,
} from '../lib/tenant-form';
import type { TenantDetails } from '../types';
import { ClientSecretReveal } from './client-secret-reveal';
import { FormTextField } from './form-text-field';
import { LogoPreview } from './logo-preview';

type SubmitStatus = { type: 'saved' } | { type: 'no-changes' } | { type: 'error'; message: string } | null;

function Section({ title, description, icon, children }: { title: string; description: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          {icon}
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>{children}</FieldGroup>
      </CardContent>
    </Card>
  );
}

const CLEARABLE_HINT = 'Leave empty to remove.';

export function TenantForm({ tenant }: { tenant: TenantDetails }) {
  const updateTenant = useUpdateTenant();
  const [status, setStatus] = useState<SubmitStatus>(null);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    formState: { errors, isDirty },
  } = useForm<TenantFormInput, unknown, TenantFormValues>({
    resolver: zodResolver(tenantFormSchema),
    defaultValues: toTenantFormValues(tenant),
    mode: 'onTouched',
  });
  const [logo, logoPrinting] = useWatch({ control, name: ['logo', 'logoPrinting'] });

  const onSubmit = handleSubmit((values) => {
    const payload = buildTenantPatch(tenant, values);
    if (isEmptyPatch(payload)) {
      reset(toTenantFormValues(tenant));
      setStatus({ type: 'no-changes' });
      return;
    }

    setStatus(null);
    updateTenant.mutate(payload, {
      onSuccess: (updated) => {
        // Clears the new-secret input and makes the saved values the new baseline.
        reset(toTenantFormValues(updated));
        setStatus({ type: 'saved' });
      },
      onError: (error) => {
        let shouldFocus = true;
        for (const [field, message] of Object.entries(getTenantFieldErrors(error))) {
          setError(field as keyof TenantFormValues, { type: 'server', message }, { shouldFocus });
          shouldFocus = false;
        }
        setStatus({ type: 'error', message: getTenantUpdateErrorMessage(error) });
      },
      // Drop the submitted variables (may include a new client secret) from mutation state.
      onSettled: () => {
        updateTenant.reset();
      },
    });
  });

  const discard = () => {
    reset(toTenantFormValues(tenant));
    setStatus(null);
  };

  const isSaving = updateTenant.isPending;

  return (
    <form onSubmit={(event) => void onSubmit(event)} noValidate className="space-y-4">
      <fieldset disabled={isSaving} className="contents">
        <Section
          title="Branding"
          description="Logos shown in the dashboard and on printed receipts."
          icon={<ImageIcon className="size-4 text-primary" aria-hidden="true" />}
        >
          <FormTextField
            id="tenant-logo"
            label="Logo URL"
            type="url"
            inputMode="url"
            placeholder="https://…"
            description={CLEARABLE_HINT}
            error={errors.logo}
            addon={<LogoPreview key={logo} src={logo} alt="Logo preview" />}
            {...register('logo')}
          />
          <FormTextField
            id="tenant-logo-printing"
            label="Printing logo URL"
            type="url"
            inputMode="url"
            placeholder="https://…"
            description={`Used on printed receipts. ${CLEARABLE_HINT}`}
            error={errors.logoPrinting}
            addon={<LogoPreview key={logoPrinting} src={logoPrinting} alt="Printing logo preview" />}
            {...register('logoPrinting')}
          />
        </Section>

        <Section
          title="Contact"
          description="How customers and the platform reach your organization."
          icon={<Mail className="size-4 text-primary" aria-hidden="true" />}
        >
          <div className="grid gap-5 md:grid-cols-2">
            <FormTextField
              id="tenant-email"
              label="Email"
              type="email"
              autoComplete="email"
              description={CLEARABLE_HINT}
              error={errors.email}
              {...register('email')}
            />
            <FormTextField
              id="tenant-phone"
              label="Phone"
              type="tel"
              autoComplete="tel"
              description={CLEARABLE_HINT}
              error={errors.phone}
              {...register('phone')}
            />
          </div>
          <FormTextField
            id="tenant-syndicate-license"
            label="Syndicate license number"
            description={CLEARABLE_HINT}
            error={errors.syndicateLicenseNumber}
            {...register('syndicateLicenseNumber')}
          />
        </Section>

        <Section
          title="API credentials"
          description="Credentials your devices and integrations use to authenticate. Treat the secret like a password."
          icon={<KeyRound className="size-4 text-primary" aria-hidden="true" />}
        >
          <FormTextField
            id="tenant-client-id"
            label="Client ID"
            autoComplete="off"
            spellCheck={false}
            className="h-10 font-mono"
            description="Must be unique across all tenants."
            error={errors.clientId}
            {...register('clientId')}
          />
          <Field>
            <FieldLabel htmlFor="tenant-current-secret">Current client secret</FieldLabel>
            <ClientSecretReveal id="tenant-current-secret" disabled={isSaving} />
            <FieldDescription>Hidden by default. Revealing it fetches it from the server; it is not stored.</FieldDescription>
          </Field>
          <Field data-invalid={Boolean(errors.clientSecret)}>
            <FieldLabel htmlFor="tenant-new-secret">New client secret</FieldLabel>
            <PasswordInput
              id="tenant-new-secret"
              autoComplete="new-password"
              placeholder="Leave blank to keep the current secret"
              className="h-10 font-mono"
              aria-invalid={Boolean(errors.clientSecret)}
              aria-describedby={errors.clientSecret ? 'tenant-new-secret-error' : 'tenant-new-secret-description'}
              {...register('clientSecret')}
            />
            <FieldDescription id="tenant-new-secret-description">
              Changing the secret will break integrations still using the old one.
            </FieldDescription>
            <FieldError id="tenant-new-secret-error" errors={[errors.clientSecret]} />
          </Field>
        </Section>

        <div className="sticky bottom-0 -mx-4 flex flex-col gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div aria-live="polite" className="min-h-5 text-sm">
            {status?.type === 'error' && (
              <Alert variant="destructive" className="py-2">
                <AlertCircle aria-hidden="true" />
                <AlertDescription>{status.message}</AlertDescription>
              </Alert>
            )}
            {status?.type === 'saved' && !isDirty && (
              <p className="flex items-center gap-2 text-green-700 dark:text-green-400" role="status">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Tenant settings saved.
              </p>
            )}
            {status?.type === 'no-changes' && !isDirty && (
              <p className="text-muted-foreground" role="status">
                There were no changes to save.
              </p>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <Button type="button" variant="outline" size="lg" disabled={!isDirty} onClick={discard}>
              Discard
            </Button>
            <Button type="submit" size="lg" disabled={!isDirty} aria-busy={isSaving}>
              {isSaving && <Loader2 className="animate-spin" aria-hidden="true" />}
              {isSaving ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </div>
      </fieldset>
    </form>
  );
}
