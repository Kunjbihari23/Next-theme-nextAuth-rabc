"use client";

import { useId } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CustomSelectControlled } from "@/components/custom/CustomSelectControlled";

export const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50, 100] as const;

/** A page size from the URL/pager, or null (= default) when not allowed. */
export const pageSizeOrNull = (size: number) =>
  DEFAULT_PAGE_SIZE_OPTIONS.find((s) => s === size) ?? null;

/**
 * Shared pagination toolbar. Used internally by `GlobalTable` and directly by
 * non-table layouts (e.g. the report-card class-browser grid) so every list in
 * the app shares one pager.
 */
export function TablePagination({
  totalCount,
  currentPage,
  pageSize,
  pageCount,
  loading = false,
  isRefreshing = false,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS as unknown as number[],
  className,
}: {
  totalCount: number;
  currentPage: number;
  pageSize: number;
  pageCount: number;
  loading?: boolean;
  isRefreshing?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  pageSizeOptions?: number[];
  className?: string;
}) {
  const t = useTranslations("GlobalTable");
  const rowsPerPageId = useId();
  const isDisabled = loading || isRefreshing;
  const safePageCount = pageCount || 1;
  const rangeFrom = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const rangeTo = Math.min(currentPage * pageSize, totalCount);
  const canGoBack = currentPage > 1 && !isDisabled;
  const canGoForward = currentPage < safePageCount && !isDisabled;

  const navButtonClass =
    "size-8 shrink-0 rounded-lg text-muted-foreground hover:bg-brand-light hover:text-brand dark:hover:bg-brand-light dark:hover:text-brand disabled:opacity-40";

  return (
    <div
      className={cn(
        "flex flex-wrap! items-center justify-between gap-3 pt-3",
        className,
      )}
      aria-label={t("paginationLabel")}
    >
      <p className="text-sm text-muted-foreground">
        {t("showingResults", {
          from: rangeFrom,
          to: rangeTo,
          total: totalCount,
        })}
      </p>

      <div className="flex flex-wrap! items-center gap-2 sm:gap-1">
        <div className="flex items-center justify-between gap-3 px-1 sm:justify-start sm:px-2">
          <span
            id={rowsPerPageId}
            className="text-xs font-medium whitespace-nowrap text-muted-foreground"
          >
            {t("rowsPerPage")}
          </span>
          <CustomSelectControlled
            labelledBy={rowsPerPageId}
            value={String(pageSize)}
            onChange={(value) => {
              const next = Number(value);
              if (next > 0) onPageSizeChange(next);
            }}
            disabled={isDisabled}
            showClearButton={false}
            placeholder={String(pageSize)}
            className="w-20 space-y-0"
            selectHeight={32}
            triggerClassName="h-8 min-h-8 justify-start rounded-lg border-border/70 bg-transparent px-2.5! pr-8! text-sm font-medium text-foreground shadow-xs [&>span:first-child]:min-w-0 [&>span:first-child]:flex-1"
            options={pageSizeOptions.map((option) => ({
              label: String(option),
              value: String(option),
            }))}
          />
        </div>

        <Separator
          orientation="vertical"
          className="mx-1 hidden h-7 sm:block"
        />

        <div className="flex items-center justify-between gap-3 px-1 sm:gap-4 sm:px-2">
          <p className="text-xs font-medium whitespace-nowrap tabular-nums text-muted-foreground">
            <span className="text-foreground">{currentPage}</span>
            <span className="mx-1 text-muted-foreground/70">/</span>
            <span>{safePageCount}</span>
          </p>

          <div
            className="flex items-center gap-1"
            role="group"
            aria-label={t("paginationNavLabel")}
          >
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onPageChange(1)}
              disabled={!canGoBack}
              className={cn(navButtonClass, "hidden sm:inline-flex")}
              aria-label={t("firstPage")}
            >
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={!canGoBack}
              className={navButtonClass}
              aria-label={t("previousPage")}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={!canGoForward}
              className={navButtonClass}
              aria-label={t("nextPage")}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onPageChange(safePageCount)}
              disabled={!canGoForward}
              className={navButtonClass}
              aria-label={t("lastPage")}
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
