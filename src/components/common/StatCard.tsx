"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { CustomToolTip } from "@/components/custom/CustomToolTip";
import { cn } from "@/lib/utils";
import type { StatCardAccent, StatCardProps } from "./type";
import {
  STAT_CARD_ACCENT_BAR,
  STAT_CARD_ACCENT_HOVER,
  STAT_CARD_ACCENT_ICON,
} from "./stat-card-accents";

const ACCENT_ICON = STAT_CARD_ACCENT_ICON;
const ACCENT_BAR = STAT_CARD_ACCENT_BAR;
const ACCENT_HOVER = STAT_CARD_ACCENT_HOVER;

/** Map legacy `iconColor` Tailwind strings → accent token. Never default to brand primary. */
function resolveAccent(
  accent: StatCardAccent | undefined,
  iconColor: string | undefined,
): StatCardAccent {
  if (accent && accent !== "primary") return accent;
  if (accent === "primary") return "violet";
  if (!iconColor) return "violet";
  const c = iconColor.toLowerCase();
  if (
    c.includes("destructive") ||
    c.includes("rose") ||
    c.includes("red-") ||
    c.includes("text-red")
  ) {
    return "rose";
  }
  if (c.includes("amber") || c.includes("orange") || c.includes("yellow")) {
    return "amber";
  }
  if (c.includes("emerald") || c.includes("green")) {
    return "emerald";
  }
  if (
    c.includes("violet") ||
    c.includes("purple") ||
    c.includes("fuchsia") ||
    c.includes("primary")
  ) {
    return "violet";
  }
  if (c.includes("sky") || c.includes("blue") || c.includes("cyan")) {
    return "sky";
  }
  return "violet";
}

/**
 * Canonical analytics / quick-view KPI tile.
 * Top accent bar + circular tinted icon - use everywhere instead of one-off cards.
 */
export function StatCard({
  title,
  value,
  icon: Icon,
  iconColor,
  hint,
  accent,
  className,
}: StatCardProps) {
  const valueRef = useRef<HTMLParagraphElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);
  const resolvedAccent = resolveAccent(accent, iconColor);

  const tooltipText =
    typeof value === "string" && value.trim() !== "" ? value : null;

  const checkTruncation = useCallback(() => {
    const el = valueRef.current;
    if (!el) return;
    setIsTruncated(
      el.scrollWidth > el.clientWidth + 1 ||
        el.scrollHeight > el.clientHeight + 1,
    );
  }, []);

  useEffect(() => {
    checkTruncation();
    const el = valueRef.current;
    if (!el) return;
    const ro = new ResizeObserver(checkTruncation);
    ro.observe(el);
    return () => ro.disconnect();
  }, [checkTruncation, value]);

  const card = (
    <article
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5",
        "transition-colors duration-200",
        ACCENT_HOVER[resolvedAccent],
        className,
      )}
    >
      <div
        className={cn("absolute inset-x-0 top-0 h-1", ACCENT_BAR[resolvedAccent])}
        aria-hidden
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {title}
          </p>
          <p
            ref={valueRef}
            className="mt-2 truncate text-2xl font-bold tabular-nums tracking-tight text-foreground"
          >
            {value}
          </p>
          {hint ? (
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {hint}
            </p>
          ) : null}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
            ACCENT_ICON[resolvedAccent],
          )}
          aria-hidden
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </article>
  );

  if (tooltipText && isTruncated) {
    return <CustomToolTip content={tooltipText}>{card}</CustomToolTip>;
  }

  return card;
}
