"use client";

import { glowColor } from "@/components/charts/chart-utils";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DonutSegment {
  key: string;
  label: string;
  value: number;
  /** Any CSS colour, e.g. "var(--chart-1)". */
  color: string;
}

/**
 * Ring of rounded, spaced segments with a soft glow. Hovering or focusing a
 * legend row (or a segment) lifts it and shows its share in the centre.
 */
export function DonutChart({
  segments,
  size = 176,
  thickness = 16,
  center,
  valueFormatter = (v) => v.toLocaleString(),
  legend = true,
  ariaLabel,
  className,
}: {
  segments: readonly DonutSegment[];
  size?: number;
  thickness?: number;
  /** Centre content when nothing is hovered; defaults to the total. */
  center?: ReactNode;
  valueFormatter?: (value: number) => string;
  legend?: boolean;
  ariaLabel: string;
  className?: string;
}) {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const radius = (size - thickness) / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  // Round caps reach thickness/2 past each end: leave room for both plus a gap.
  const gap = segments.length > 1 ? thickness + 6 : 0;

  const lengths = segments.map((s) => (s.value / total) * circumference);
  const arcs = segments.map((s, i) => ({
    ...s,
    length: Math.max(lengths[i] - gap, 0.01),
    offset: lengths.slice(0, i).reduce((a, b) => a + b, 0) + gap / 2,
  }));

  const active = segments.find((s) => s.key === activeKey);

  return (
    <figure
      className={cn("flex min-w-0 flex-col items-center gap-5", className)}
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          aria-hidden
          className="-rotate-90 overflow-visible"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--muted)"
            strokeOpacity={0.5}
            strokeWidth={thickness}
          />
          {arcs.map((a) => (
            <circle
              key={a.key}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={a.color}
              strokeWidth={a.key === activeKey ? thickness + 4 : thickness}
              strokeLinecap="round"
              strokeDasharray={`${a.length} ${circumference - a.length}`}
              strokeDashoffset={-a.offset}
              className="transition-[stroke-width,opacity] duration-300"
              opacity={activeKey && a.key !== activeKey ? 0.45 : 1}
              style={{
                filter: `drop-shadow(0 0 6px ${glowColor(a.color, 60)})`,
              }}
              onPointerEnter={() => setActiveKey(a.key)}
              onPointerLeave={() => setActiveKey(null)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {active ? (
            <>
              <span className="text-2xl font-semibold tabular-nums tracking-tight">
                {Math.round((active.value / total) * 100)}%
              </span>
              <span className="text-xs text-muted-foreground">
                {active.label}
              </span>
            </>
          ) : (
            (center ?? (
              <span className="text-2xl font-semibold tabular-nums tracking-tight">
                {valueFormatter(total)}
              </span>
            ))
          )}
        </div>
      </div>

      {legend ? (
        <ul aria-label={ariaLabel} className="w-full space-y-1">
          {segments.map((s) => (
            <li key={s.key}>
              <button
                type="button"
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring/50",
                  s.key === activeKey && "bg-muted/60",
                )}
                onPointerEnter={() => setActiveKey(s.key)}
                onPointerLeave={() => setActiveKey(null)}
                onFocus={() => setActiveKey(s.key)}
                onBlur={() => setActiveKey(null)}
              >
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{
                    background: s.color,
                    boxShadow: `0 0 8px ${glowColor(s.color, 100)}`,
                  }}
                />
                <span className="flex-1 truncate text-left text-muted-foreground">
                  {s.label}
                </span>
                <span className="font-medium tabular-nums">
                  {valueFormatter(s.value)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <figcaption className="sr-only">{ariaLabel}</figcaption>
      )}
    </figure>
  );
}
