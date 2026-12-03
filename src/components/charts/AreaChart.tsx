"use client";

import { useId, useState, type PointerEvent } from "react";
import {
  compactNumber,
  niceScale,
  smoothPath,
  useElementWidth,
  type Point,
  glowColor,
} from "@/components/charts/chart-utils";
import { cn } from "@/lib/utils";

export interface AreaSeries {
  key: string;
  label: string;
  values: readonly number[];
  /** Any CSS colour; defaults to the theme chart colours. */
  color?: string;
  /** Fill under the line with a fading gradient. Default true for the first series. */
  area?: boolean;
}

const DEFAULT_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-5)"];

const glow = (color: string, blur = 6) =>
  `drop-shadow(0 0 ${blur}px ${glowColor(color, 65)})`;

/**
 * Smooth line / area chart with a soft glow in the series colour.
 * Hover (or touch) shows a crosshair and a tooltip; `marker` keeps one point
 * highlighted when nothing is hovered. Use `showAxis={false}` for sparklines.
 */
export function AreaChart({
  labels,
  series,
  height = 240,
  showAxis = true,
  xLabelEvery = 1,
  marker,
  valueFormatter = (v) => v.toLocaleString(),
  legend = series.length > 1,
  ariaLabel,
  className,
}: {
  labels: readonly string[];
  series: readonly AreaSeries[];
  height?: number;
  showAxis?: boolean;
  /** Show every n-th x label (dense data). */
  xLabelEvery?: number;
  /** Index highlighted when not hovering. */
  marker?: number;
  valueFormatter?: (value: number) => string;
  legend?: boolean;
  ariaLabel: string;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const count = labels.length;
  const padL = showAxis ? 36 : 2;
  const padR = showAxis ? 8 : 2;
  const padT = marker != null || showAxis ? 16 : 6;
  const padB = showAxis ? 26 : 2;
  const plotW = Math.max(0, width - padL - padR);
  const plotH = Math.max(0, height - padT - padB);

  const peak = Math.max(0, ...series.flatMap((s) => s.values));
  const scale = showAxis
    ? niceScale(peak, 5)
    : { max: peak * 1.15 || 1, ticks: [] as number[] };
  const step = count > 1 ? plotW / (count - 1) : 0;
  const x = (i: number) => padL + (count > 1 ? i * step : plotW / 2);
  const y = (v: number) => padT + plotH - (v / scale.max) * plotH;

  const lines = series.map((s, index) => {
    const color = s.color ?? DEFAULT_COLORS[index % DEFAULT_COLORS.length];
    const points: Point[] = s.values.map((v, i) => [x(i), y(v)]);
    const line = smoothPath(points);
    const area =
      points.length > 1
        ? `${line} L${points[points.length - 1][0]},${padT + plotH} L${points[0][0]},${padT + plotH} Z`
        : "";
    return { ...s, color, line, area, filled: s.area ?? index === 0 };
  });

  const active = hover ?? marker ?? null;

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (count === 0 || step === 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const i = Math.round((event.clientX - rect.left - padL) / step);
    setHover(Math.min(count - 1, Math.max(0, i)));
  };

  const tooltipTop =
    active != null
      ? Math.min(...lines.map((l) => y(l.values[active] ?? 0)))
      : 0;

  const flipTooltip = tooltipTop < 64;

  return (
    <figure className={cn("min-w-0", className)}>
      <div ref={ref} className="relative w-full" style={{ height }}>
        {width > 0 ? (
          <svg
            width={width}
            height={height}
            aria-hidden
            className="block touch-pan-y overflow-visible"
            onPointerMove={onPointerMove}
            onPointerLeave={() => setHover(null)}
          >
            <defs>
              {lines.map((l) => (
                <linearGradient
                  key={l.key}
                  id={`${uid}-${l.key}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    style={{ stopColor: l.color, stopOpacity: 0.38 }}
                  />
                  <stop
                    offset="100%"
                    style={{ stopColor: l.color, stopOpacity: 0 }}
                  />
                </linearGradient>
              ))}
            </defs>

            {showAxis
              ? scale.ticks.map((tick) => (
                  <g key={tick}>
                    <line
                      x1={padL}
                      x2={padL + plotW}
                      y1={y(tick)}
                      y2={y(tick)}
                      stroke="var(--border)"
                      strokeDasharray="3 5"
                      strokeOpacity={0.8}
                    />
                    <text
                      x={padL - 10}
                      y={y(tick)}
                      textAnchor="end"
                      dominantBaseline="middle"
                      className="fill-muted-foreground text-[11px] tabular-nums"
                    >
                      {compactNumber(tick)}
                    </text>
                  </g>
                ))
              : null}

            {showAxis
              ? labels.map((label, i) =>
                  i % xLabelEvery === 0 ? (
                    <text
                      key={label + i}
                      x={x(i)}
                      y={height - 6}
                      textAnchor="middle"
                      className={cn(
                        "text-[11px] transition-colors",
                        i === active
                          ? "fill-foreground font-medium"
                          : "fill-muted-foreground",
                      )}
                    >
                      {label}
                    </text>
                  ) : null,
                )
              : null}

            {lines.map((l) =>
              l.filled ? (
                <path
                  key={`a-${l.key}`}
                  d={l.area}
                  fill={`url(#${uid}-${l.key})`}
                />
              ) : null,
            )}
            {lines.map((l) => (
              <path
                key={`l-${l.key}`}
                d={l.line}
                fill="none"
                stroke={l.color}
                strokeWidth={2}
                strokeLinecap="round"
                style={{ filter: glow(l.color) }}
              />
            ))}

            {active != null ? (
              <g aria-hidden>
                <line
                  x1={x(active)}
                  x2={x(active)}
                  y1={padT}
                  y2={padT + plotH}
                  stroke="var(--muted-foreground)"
                  strokeOpacity={0.45}
                  strokeDasharray="3 4"
                />
                {lines.map((l) => (
                  <circle
                    key={`p-${l.key}`}
                    cx={x(active)}
                    cy={y(l.values[active] ?? 0)}
                    r={4.5}
                    fill="var(--card)"
                    stroke={l.color}
                    strokeWidth={2.5}
                    style={{ filter: glow(l.color, 5) }}
                  />
                ))}
              </g>
            ) : null}
          </svg>
        ) : null}

        {active != null && width > 0 ? (
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute z-10 -translate-x-1/2 rounded-xl border border-border/70 bg-popover/95 px-2.5 py-1.5 text-xs whitespace-nowrap text-popover-foreground shadow-lg backdrop-blur-md",
              !flipTooltip && "-translate-y-full",
            )}
            style={{
              left: Math.min(Math.max(x(active), 48), width - 48),
              // Near the top edge the tooltip goes under the point instead.
              top: flipTooltip ? tooltipTop + 14 : tooltipTop - 10,
            }}
          >
            {lines.length > 1 || hover != null ? (
              <p className="mb-0.5 text-[11px] text-muted-foreground">
                {labels[active]}
              </p>
            ) : null}
            {lines.map((l) => (
              <p
                key={l.key}
                className="flex items-center gap-1.5 font-medium tabular-nums"
              >
                {lines.length > 1 ? (
                  <span
                    className="size-1.5 rounded-full"
                    style={{ background: l.color }}
                  />
                ) : null}
                {valueFormatter(l.values[active] ?? 0)}
              </p>
            ))}
          </div>
        ) : null}
      </div>

      {legend ? (
        <figcaption className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          {lines.map((l) => (
            <span key={l.key} className="inline-flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{
                  background: l.color,
                  boxShadow: `0 0 8px ${glowColor(l.color, 100)}`,
                }}
              />
              {l.label}
            </span>
          ))}
        </figcaption>
      ) : null}

      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th scope="col">Label</th>
            {lines.map((l) => (
              <th key={l.key} scope="col">
                {l.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((label, i) => (
            <tr key={label + i}>
              <th scope="row">{label}</th>
              {lines.map((l) => (
                <td key={l.key}>{valueFormatter(l.values[i] ?? 0)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
