"use client";

import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { STAT_CARD_ACCENT_ICON } from "@/components/common/stat-card-accents";
import type { StatCardAccent } from "@/components/common/type";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});
const formatNumber = (value: number) => numberFormatter.format(value);

export type MetricItem = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  /** Lucide icon in StatCard-style tinted pill. */
  icon?: LucideIcon;
  accent?: StatCardAccent;
};

/** A row of figures in one card, instead of one heavy tile per number. */
export function MetricStrip({
  items,
  loading = false,
  className,
}: {
  items: MetricItem[];
  loading?: boolean;
  className?: string;
}) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]",
        className,
      )}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const accent = item.accent ?? "violet";
        return (
          <div key={item.label} className="min-w-0">
            <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              {Icon ? (
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                    STAT_CARD_ACCENT_ICON[accent],
                  )}
                  aria-hidden
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
              ) : null}
              {item.label}
            </dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-foreground">
              {loading ? <Skeleton className="h-7 w-20" /> : item.value}
            </dd>
            {item.hint && !loading ? (
              <dd className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {item.hint}
              </dd>
            ) : null}
          </div>
        );
      })}
    </dl>
  );
}

export type RankedRow = {
  key: string;
  name: string;
  total: number;
  detail?: ReactNode;
};

type RankedBreakdownProps = {
  rows: RankedRow[];
  /** Bar colour: pass the series colour so it matches the charts. */
  color: string;
  loading?: boolean;
  emptyLabel?: string;
  unit?: string;
  /** How the number is printed. Defaults to credits. */
  formatValue?: (value: number) => string;
  /** Share of the whole next to each number. Off for averages, where a share
   * of the sum means nothing. */
  showShare?: boolean;
  /** Bars relative to this instead of the largest row (e.g. 100 for %). */
  scaleMax?: number;
  /** Makes each row a button that drills into it. */
  onSelect?: (row: RankedRow) => void;
};

const COLLAPSED_ROWS = 8;

/**
 * Ranked list with a share bar per row. It is the chart and the table at once:
 * readable on a phone, and plain list markup for screen readers.
 */
export function RankedBreakdown({
  rows,
  color,
  loading = false,
  emptyLabel = "No credits used in this period.",
  unit = "credits",
  formatValue = formatNumber,
  showShare = true,
  scaleMax,
  onSelect,
}: RankedBreakdownProps) {
  const [expanded, setExpanded] = useState(false);

  if (loading) {
    return (
      <div className="space-y-4 py-2" aria-busy="true">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-1.5 w-full" />
          </div>
        ))}
      </div>
    );
  }

  const sorted = [...rows].sort((a, b) => b.total - a.total);
  const sum = sorted.reduce((acc, r) => acc + r.total, 0);
  if (sorted.length === 0 || (showShare && sum <= 0)) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        {emptyLabel}
      </p>
    );
  }

  // Bars are relative to the largest row, so the ranking reads at a glance;
  // the exact share of the whole sits next to the number.
  const max = scaleMax ?? sorted[0].total;
  const shown = expanded ? sorted : sorted.slice(0, COLLAPSED_ROWS);

  return (
    <div>
      <ol className="divide-y divide-border/60">
        {shown.map((row) => {
          const share = sum > 0 ? Math.round((row.total / sum) * 100) : 0;
          const body = (
            <>
              <span
                className="truncate text-sm font-medium text-foreground"
                title={row.name}
              >
                {row.name}
              </span>
              <span className="text-right text-sm font-semibold tabular-nums text-foreground">
                {formatValue(row.total)}
                <span className="sr-only"> {unit}</span>
                {showShare ? (
                  <span className="ml-2 inline-block min-w-[2.5rem] text-xs font-normal text-muted-foreground">
                    {share}%
                  </span>
                ) : null}
              </span>
              <div
                className="col-span-2 h-1.5 overflow-hidden rounded-full bg-muted"
                aria-hidden
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width:
                      row.total > 0 && max > 0
                        ? `${Math.min(Math.max((row.total / max) * 100, 1.5), 100)}%`
                        : 0,
                    backgroundColor: color,
                  }}
                />
              </div>
              {row.detail ? (
                <p className="col-span-2 text-xs text-muted-foreground">
                  {row.detail}
                </p>
              ) : null}
            </>
          );
          const grid =
            "grid w-full grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1.5 py-3 text-left";
          return (
            <li key={row.key}>
              {onSelect ? (
                <button
                  type="button"
                  onClick={() => onSelect(row)}
                  className={cn(
                    grid,
                    "cursor-pointer rounded-lg px-2 transition-colors duration-200 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                >
                  {body}
                </button>
              ) : (
                <div className={grid}>{body}</div>
              )}
            </li>
          );
        })}
      </ol>
      {sorted.length > COLLAPSED_ROWS ? (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 cursor-pointer rounded-lg px-2 py-1.5 text-sm font-medium text-primary transition-colors duration-200 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {expanded ? "Show fewer" : `Show all ${sorted.length}`}
        </button>
      ) : null}
    </div>
  );
}
