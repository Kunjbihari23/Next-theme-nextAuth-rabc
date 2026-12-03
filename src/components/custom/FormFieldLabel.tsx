"use client";

import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { FieldLabel } from "@/components/common/RequiredLabel";
import { useFieldRequired } from "@/hooks/use-field-required";
import { cn } from "@/lib/utils";

type FormFieldLabelProps = {
  name?: string;
  label?: ReactNode;
  required?: boolean;
  icon?: ReactNode;
  className?: string;
  /** Right-aligned control (e.g. Generate answer). */
  action?: ReactNode;
  /** id of the control this label names. */
  htmlFor?: string;
};

export function FormFieldLabel({
  name,
  label,
  required,
  icon,
  className,
  action,
  htmlFor,
}: FormFieldLabelProps) {
  const isRequired = useFieldRequired(name, required);

  if (!label) return null;

  return (
    <div
      className={cn(
        "flex gap-1.5",
        action &&
          "w-full flex-wrap items-center justify-between gap-x-2 gap-y-1.5",
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-1.5">
        {icon ? (
          <div className="pointer-events-none text-muted-foreground">
            {icon}
          </div>
        ) : null}
        <Label
          htmlFor={htmlFor}
          className="text-sm font-medium text-foreground"
        >
          <FieldLabel label={label} required={isRequired} />
        </Label>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
