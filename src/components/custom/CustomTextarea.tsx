"use client";

import type { ReactNode } from "react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { getFieldPlaceholder } from "@/utils/field-placeholder";
import { FormFieldLabel } from "./FormFieldLabel";
import {
  type FieldAppearance,
  getFieldTextareaClassName,
} from "./field-appearance";

type CustomTextareaProps = React.ComponentProps<"textarea"> & {
  label?: ReactNode;
  required?: boolean;
  wrapperClassName?: string;
  error?: string;
  appearance?: FieldAppearance;
};

export default function CustomTextarea({
  label,
  required,
  wrapperClassName,
  error,
  appearance = "default",
  className,
  id,
  placeholder,
  ...props
}: CustomTextareaProps) {
  const resolvedPlaceholder = placeholder ?? getFieldPlaceholder(label);

  return (
    <div className={cn("space-y-2", wrapperClassName)}>
      <FormFieldLabel name={id} label={label} required={required} />
      <Textarea
        id={id}
        aria-invalid={!!error}
        placeholder={resolvedPlaceholder}
        className={getFieldTextareaClassName(appearance, {
          className,
          error: !!error,
        })}
        {...props}
      />
      {error ? (
        <p className="text-sm text-destructive dark:text-red-400">{error}</p>
      ) : null}
    </div>
  );
}
