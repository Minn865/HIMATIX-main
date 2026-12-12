import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { Icon, type IconName } from '../Icon';

const controlBase =
  'w-full rounded-xl border-2 border-ink/10 bg-white px-4 text-sm text-ink placeholder:text-ink-soft/60 transition focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15 disabled:cursor-not-allowed disabled:bg-ink/5';

interface FieldWrapperProps {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

function FieldWrapper({ label, htmlFor, hint, error, required, children }: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink">
        {label}
        {required ? <span className="ml-1 text-coral">*</span> : null}
      </label>
      {children}
      {error ? (
        <p className="flex items-center gap-1.5 text-xs font-medium text-coral" role="alert">
          <Icon name="alert" className="h-3.5 w-3.5" /> {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-soft">{hint}</p>
      ) : null}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  icon?: IconName;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, icon, className, id, required, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <FieldWrapper
      label={label}
      htmlFor={inputId}
      hint={hint}
      error={error}
      required={required}
    >
      <div className="relative">
        {icon ? (
          <Icon
            name={icon}
            className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-soft"
          />
        ) : null}
        <input
          ref={ref}
          id={inputId}
          className={cn(controlBase, 'h-11', icon && 'pl-11', error && 'border-coral', className)}
          aria-invalid={error ? true : undefined}
          required={required}
          {...props}
        />
      </div>
    </FieldWrapper>
  );
});

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  hint?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, className, id, required, children, ...props },
  ref,
) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <FieldWrapper
      label={label}
      htmlFor={selectId}
      hint={hint}
      error={error}
      required={required}
    >
      <select
        ref={ref}
        id={selectId}
        className={cn(controlBase, 'h-11', error && 'border-coral', className)}
        aria-invalid={error ? true : undefined}
        required={required}
        {...props}
      >
        {children}
      </select>
    </FieldWrapper>
  );
});

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, className, id, required, rows = 4, ...props },
  ref,
) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;

  return (
    <FieldWrapper
      label={label}
      htmlFor={textareaId}
      hint={hint}
      error={error}
      required={required}
    >
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        className={cn(controlBase, 'py-3', error && 'border-coral', className)}
        aria-invalid={error ? true : undefined}
        required={required}
        {...props}
      />
    </FieldWrapper>
  );
});
