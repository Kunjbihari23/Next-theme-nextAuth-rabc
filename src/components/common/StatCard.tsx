"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { CustomToolTip } from "@/components/custom/CustomToolTip";
import { DeltaBadge } from "@/components/common/DeltaBadge";
import { RoundLink } from "@/components/common/WidgetCard";
import { cn } from "@/lib/utils";
import type { StatCardAccent, StatCardProps } from "./type";
import {
  STAT_CARD_ACCENT_HOVER,
  STAT_CARD_ACCENT_ICON,
} from "./stat-card-accents";

const ACCENT_ICON = STAT_CARD_ACCENT_ICON;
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
 * Round tinted icon + title, big value with an optional change badge, footer row.
 */
export function StatCard({
  title,
  value,
  icon: Icon,
  iconColor,
  hint,
  accent,
  delta,
  deltaInverse,
  href,
  footer,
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
        "panel-surface relative flex flex-col gap-4 overflow-hidden rounded-3xl p-5",
        "transition-[border-color,transform] duration-200 hover:-translate-y-0.5",
        ACCENT_HOVER[resolvedAccent],
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-full",
              ACCENT_ICON[resolvedAccent],
            )}
            aria-hidden
          >
            <Icon className="size-4.5" />
          </div>
          <p className="min-w-0 text-sm leading-tight font-medium text-foreground">
            {title}
          </p>
        </div>
        {href ? <RoundLink href={href} label={title} /> : null}
      </div>
      <div className="flex items-start gap-1.5">
        <p
          ref={valueRef}
          className="min-w-0 truncate text-3xl font-semibold tracking-tight text-foreground tabular-nums"
        >
          {value}
        </p>
        {delta != null ? (
          <DeltaBadge value={delta} inverse={deltaInverse} className="mt-1" />
        ) : null}
      </div>
      {hint || footer ? (
        <div className="flex min-h-8 items-center justify-between gap-3">
          {hint ? (
            <p className="text-xs leading-relaxed text-muted-foreground">
              {hint}
            </p>
          ) : (
            <span />
          )}
          {footer}
        </div>
      ) : null}
    </article>
  );

  if (tooltipText && isTruncated) {
    return <CustomToolTip content={tooltipText}>{card}</CustomToolTip>;
  }

  return card;
}
