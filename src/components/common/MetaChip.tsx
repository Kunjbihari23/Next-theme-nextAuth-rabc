"use client";

import type { ReactNode } from "react";
import { TruncatedWithTooltip } from "@/components/common/TruncatedWithTooltip";

export const MetaChip = ({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value?: string | null;
}) => {
  const display = value?.trim() || "-";
  const tooltipContent = value?.trim() || null;

  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-background/60 px-3 py-2.5 backdrop-blur-sm">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-foreground/70">
          {label}
        </p>
        <TruncatedWithTooltip
          as="p"
          content={tooltipContent}
          className="text-sm font-medium text-foreground wrap-break-word sm:truncate"
        >
          {display}
        </TruncatedWithTooltip>
      </div>
    </div>
  );
};
