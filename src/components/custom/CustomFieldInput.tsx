"use client";

import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { getFieldPlaceholder } from "@/utils/field-placeholder";
import { FormFieldLabel } from "./FormFieldLabel";
import {
  type FieldAppearance,
  getFieldInputClassName,
} from "./field-appearance";

type CustomFieldInputProps = React.ComponentProps<"input"> & {
  label?: ReactNode;
  required?: boolean;
  wrapperClassName?: string;
  error?: string;
  appearance?: FieldAppearance;
  /** Shown under the input; replaced by `error` while there is one. */
  hint?: ReactNode;
  /** Icon inside the input on the right (e.g. a lock on a read-only field). */
  endIcon?: ReactNode;
};

export default function CustomFieldInput({
  label,
  required,
  wrapperClassName,
  error,
  appearance = "default",
  hint,
  endIcon,
  className,
  id,
  placeholder,
  min,
  max,
  ...props
}: CustomFieldInputProps) {
  const resolvedPlaceholder = placeholder ?? getFieldPlaceholder(label);
  const messageId = id && (error || hint) ? `${id}-message` : undefined;

  const input = (
    <Input
      id={id}
      aria-invalid={!!error}
      aria-describedby={messageId}
      placeholder={resolvedPlaceholder}
      min={min}
      max={max}
      className={getFieldInputClassName(appearance, {
        className: cn(endIcon && "pr-10", className),
        error: !!error,
      })}
      {...props}
    />
  );

  return (
    <div className={cn("space-y-2", wrapperClassName)}>
      <FormFieldLabel name={id} label={label} required={required} />
      {endIcon ? (
        <div className="relative">
          {input}
          <span
            aria-hidden
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground [&_svg]:h-4 [&_svg]:w-4"
          >
            {endIcon}
          </span>
        </div>
      ) : (
        input
      )}
      {error ? (
        <p
          id={messageId}
          data-validation-error="true"
          className="text-sm text-destructive dark:text-red-400"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
