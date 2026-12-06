import type { ComponentProps, ReactNode } from 'react';
import type { FieldError as HookFormFieldError } from 'react-hook-form';

import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

type FormTextFieldProps = ComponentProps<typeof Input> & {
  id: string;
  label: string;
  description?: ReactNode;
  error?: HookFormFieldError;
  /** Rendered after the input (e.g. a preview). */
  addon?: ReactNode;
};

/** Label + input + description + error, with aria wiring. */
export function FormTextField({ id, label, description, error, addon, className, ...inputProps }: FormTextFieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="flex items-center gap-3">
        <Input
          id={id}
          className={className ?? 'h-10'}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...inputProps}
        />
        {addon}
      </div>
      {description && <FieldDescription id={descriptionId}>{description}</FieldDescription>}
      <FieldError id={errorId} errors={[error]} />
    </Field>
  );
}
