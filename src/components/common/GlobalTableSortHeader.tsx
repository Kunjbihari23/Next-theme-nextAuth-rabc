"use client";

import { Button } from "@/components/ui/button";
import { CustomToolTip } from "@/components/custom/CustomToolTip";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

export type SortOrderValue = "ASC" | "DESC" | null;

interface GlobalTableSortHeaderProps {
  label: React.ReactNode;
  sortOrder?: SortOrderValue;
  onSortClick: () => void;
  disabled?: boolean;
  className?: string;
}

export function GlobalTableSortHeader({
  label,
  sortOrder = null,
  onSortClick,
  disabled = false,
  className,
}: GlobalTableSortHeaderProps) {
  const SortIcon =
    sortOrder === "ASC"
      ? ArrowUp
      : sortOrder === "DESC"
        ? ArrowDown
        : ArrowUpDown;

  const tooltipText =
    sortOrder === "ASC"
      ? "Sorted ascending — click for DESC"
      : sortOrder === "DESC"
        ? "Sorted descending — click to clear"
        : "Click to sort ASC";

  return (
    <CustomToolTip content={tooltipText}>
      <Button
        type="button"
        variant="ghost"
        disabled={disabled}
        onClick={onSortClick}
        className={cn(
          "flex h-auto w-full items-start justify-start gap-2 px-0! py-0 font-medium text-muted-foreground hover:bg-transparent hover:text-foreground",
          sortOrder && "text-primary",
          className,
        )}
      >
        <SortIcon
          className={cn(
            "h-4 w-4 shrink-0",
            sortOrder ? "text-primary" : "opacity-50",
          )}
        />
        <span className="truncate">{label}</span>
      </Button>
    </CustomToolTip>
  );
}
