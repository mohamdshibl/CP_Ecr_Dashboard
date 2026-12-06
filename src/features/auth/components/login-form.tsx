import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { PasswordInput } from '@/components/password-input';
import { Input } from '@/components/ui/input';
import type { ApiError } from '@/lib/api';

import { useLogin } from '../hooks/use-login';
import { getLoginErrorMessage } from '../lib/login-error';
import {
  LOGIN_FIELDS,
  loginSchema,
  type LoginFormInput,
  type LoginFormValues,
} from '../schemas/login-schema';


const ERROR_ALERT_ID = 'login-error';

export function LoginForm() {
  const loginMutation = useLogin();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormInput, unknown, LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
    mode: 'onTouched',
  });

  const applyServerFieldErrors = (error: ApiError) => {
    let shouldFocus = true;
    for (const field of LOGIN_FIELDS) {
      const message = error.fieldErrors[field];
      if (message) {
        setError(field, { type: 'server', message }, { shouldFocus });
        shouldFocus = false;
      }
    }
  };

  const onSubmit = handleSubmit((values) => {
    loginMutation.mutate(values, { onError: applyServerFieldErrors });
  });

  const isPending = loginMutation.isPending;
  const errorMessage = loginMutation.error ? getLoginErrorMessage(loginMutation.error) : null;

  return (
    <form onSubmit={(event) => void onSubmit(event)} noValidate aria-describedby={errorMessage ? ERROR_ALERT_ID : undefined}>
      <fieldset disabled={isPending} className="contents">
        <FieldGroup>
          {errorMessage && (
            <Alert variant="destructive" id={ERROR_ALERT_ID} aria-live="assertive">
              <AlertCircle aria-hidden="true" />
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}

          <Field data-invalid={Boolean(errors.username)}>
            <FieldLabel htmlFor="username">Username</FieldLabel>
            <Input
              id="username"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoFocus
              className="h-10"
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? 'username-error' : undefined}
              {...register('username')}
            />
            <FieldError id="username-error" errors={[errors.username]} />
          </Field>

          <Field data-invalid={Boolean(errors.password)}>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <PasswordInput
              id="password"
              autoComplete="current-password"
              className="h-10"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'password-error' : undefined}
              {...register('password')}
            />
            <FieldError id="password-error" errors={[errors.password]} />
          </Field>

          <Button type="submit" size="lg" className="h-10 w-full" aria-busy={isPending}>
            {isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            {isPending ? 'Signing in…' : 'Sign in'}
          </Button>
        </FieldGroup>
      </fieldset>
    </form>
  );
}
