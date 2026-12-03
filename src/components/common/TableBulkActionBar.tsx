"use client";

/* Hallmark · component: bulk-action-bar · genre: modern-minimal · theme: app-tokens
 * states: default · hover · focus · active · disabled (via Button) · loading (via actions)
 * contrast: pass (primary/muted on card)
 */

import type { ReactNode } from "react";
import { CheckSquare, ListChecks } from "lucide-react";
import { useTranslations } from "next-intl";
import CustomButton from "@/components/custom/CustomButton";

type TableBulkActionBarProps = {
  selectedCount: number;
  selectAllMatching?: boolean;
  selectAllMatchingKind?: "role" | "filters";
  onClear: () => void;
  children?: ReactNode;
};

export function TableBulkActionBar({
  selectedCount,
  selectAllMatching = false,
  selectAllMatchingKind = "role",
  onClear,
  children,
}: TableBulkActionBarProps) {
  const t = useTranslations("GlobalTable");

  if (selectedCount <= 0) return null;

  const label = selectAllMatching
    ? selectAllMatchingKind === "filters"
      ? t("allFiltersSelected", { count: selectedCount })
      : t("allMatchingSelected", { count: selectedCount })
    : t("selectedCount", { count: selectedCount });

  const hint = selectAllMatching
    ? selectAllMatchingKind === "filters"
      ? t("bulkScopeFiltersHint")
      : t("bulkScopeRoleHint")
    : t("bulkScopePageHint");

  const ScopeIcon = selectAllMatching ? ListChecks : CheckSquare;

  return (
    <div
      className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-2 overflow-visible rounded-2xl border border-border/80 bg-card px-3 py-2.5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200 sm:gap-x-3 sm:px-3.5"
      role="region"
      aria-label={label}
    >
      {/* Status: side-by-side when space (image layout); wraps to own row when tight - never truncate */}
      <div className="flex min-w-0 flex-[1_1_12rem] items-start gap-2.5">
        <span
          className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
          aria-hidden
        >
          <ScopeIcon className="size-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="whitespace-normal break-words text-pretty text-sm font-semibold leading-snug text-foreground [font-variant-numeric:tabular-nums]">
            {label}
          </p>
          <p className="mt-0.5 whitespace-normal break-words text-pretty text-[11px] leading-snug text-muted-foreground">
            {hint}
          </p>
        </div>
      </div>

      {/* Actions + Clear: wrap as a group; sits right when room */}
      <div className="flex min-w-0 flex-[1_1_auto] flex-wrap items-center gap-1.5 sm:gap-2">
        {children}
        {children ? (
          <span
            className="mx-0.5 hidden h-5 w-px shrink-0 bg-border sm:block"
            aria-hidden
          />
        ) : null}
        <CustomButton
          type="button"
          variant="ghost"
          size="sm"
          className="h-9 shrink-0 rounded-xl border! border-dashed! border-primary/70 px-3 text-xs text-muted-foreground hover:bg-primary/10! hover:text-foreground dark:hover:bg-primary/12! dark:hover:text-foreground"
          onClick={onClear}
        >
          {t("clearSelection")}
        </CustomButton>
      </div>
    </div>
  );
}
