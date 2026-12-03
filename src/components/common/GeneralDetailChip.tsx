"use client";

import { TruncatedWithTooltip } from "@/components/common/TruncatedWithTooltip";
import type { GeneralDetailChipProps } from "@/components/common/type";
import { cn } from "@/lib/utils";

export function GeneralDetailChip({
  label,
  value,
  className,
  valueClassName,
  valueTitle,
  variant = "default",
}: GeneralDetailChipProps) {
  const isCompact = variant === "compact";

  return (
    <div
      className={cn(
        "flex min-w-0 w-full flex-col overflow-hidden rounded-lg border border-border/40 bg-muted/40",
        isCompact ? "px-2 py-1.5 sm:px-2.5 sm:py-2" : "px-2.5 py-2 sm:px-3",
        className,
      )}
    >
      <p
        className={cn(
          "truncate font-medium uppercase tracking-wide text-muted-foreground",
          isCompact ? "text-[9px]" : "text-[10px]",
        )}
      >
        {label}
      </p>
      <TruncatedWithTooltip
        as="div"
        content={
          valueTitle ??
          (typeof value === "string" || typeof value === "number"
            ? String(value)
            : null)
        }
        className={cn(
          "mt-0.5 min-w-0 font-semibold leading-tight text-foreground",
          isCompact
            ? "truncate text-xs"
            : "text-sm leading-snug wrap-anywhere hyphens-auto",
          valueClassName,
        )}
      >
        {value ?? "-"}
      </TruncatedWithTooltip>
    </div>
  );
}
