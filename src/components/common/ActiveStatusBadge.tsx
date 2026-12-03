"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ActiveStatusBadgeProps } from "./type";

export function ActiveStatusBadge({
  isActive,
  activeLabel,
  inactiveLabel,
  className,
}: ActiveStatusBadgeProps) {
  return (
    <Badge
      statusColor={isActive ? "green" : "red"}
      className={cn(
        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold normal-case",
        className,
      )}
    >
      {isActive ? activeLabel : inactiveLabel}
    </Badge>
  );
}
