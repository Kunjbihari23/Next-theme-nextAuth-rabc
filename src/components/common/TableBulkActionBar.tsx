"use client";

/* Hallmark · component: bulk-action-bar · genre: modern-minimal · theme: app-tokens
 * states: default · hover · focus · active · disabled (via Button) · loading (via actions)
 * contrast: pass (primary/muted on card)
 */

import type { ReactNode } from "react";
import { CheckSquare, ListChecks, X } from "lucide-react";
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
      className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 overflow-visible rounded-2xl border border-primary/25 bg-[color-mix(in_oklab,var(--brand)_7%,var(--surface-solid))] py-2 pr-2 pl-3 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 motion-safe:duration-200"
      role="region"
      aria-label={label}
    >
      {/* Status: side-by-side when space (image layout); wraps to own row when tight - never truncate */}
      <div className="flex min-w-0 flex-[1_1_12rem] items-center gap-2.5">
        <span
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
          aria-hidden
        >
          <ScopeIcon className="size-4" />
        </span>
        <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
          <p className="text-sm font-semibold leading-snug text-foreground tabular-nums">
            {label}
          </p>
          <p className="text-xs leading-snug text-muted-foreground">{hint}</p>
        </div>
      </div>

      {/* Actions + Clear: wrap as a group; sits right when room */}
      <div className="ml-auto flex min-w-0 flex-wrap items-center gap-1.5">
        {children}
        <CustomButton
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0 rounded-xl"
          onClick={onClear}
        >
          <X aria-hidden />
          {t("clearSelection")}
        </CustomButton>
      </div>
    </div>
  );
}
