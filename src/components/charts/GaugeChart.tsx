import { glowColor } from "@/components/charts/chart-utils";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Half-ring progress gauge (value of max) with a glowing filled part.
 * Centre shows `label` above the percentage.
 */
export function GaugeChart({
  value,
  max = 100,
  label,
  width = 240,
  thickness = 22,
  color = "var(--chart-1)",
  legend,
  className,
}: {
  value: number;
  max?: number;
  label?: string;
  width?: number;
  thickness?: number;
  color?: string;
  /** Optional row under the gauge, e.g. "● Current  ● Goal". */
  legend?: ReactNode;
  className?: string;
}) {
  const percent = Math.round(
    Math.min(Math.max(value / (max || 1), 0), 1) * 100,
  );
  const r = (width - thickness) / 2;
  const cx = width / 2;
  const cy = r + thickness / 2;
  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  // Leave a small break between the filled part and the track.
  const gap = percent > 0 && percent < 100 ? 2 : 0;

  return (
    <figure className={cn("flex min-w-0 flex-col items-center", className)}>
      <div className="relative" style={{ width, height: cy + 4 }}>
        <svg
          width={width}
          height={cy + 4}
          viewBox={`0 0 ${width} ${cy + 4}`}
          role="img"
          aria-label={`${label ?? ""} ${percent}%`.trim()}
          className="overflow-visible"
        >
          <path
            d={arc}
            pathLength={100}
            fill="none"
            stroke="var(--muted-foreground)"
            strokeOpacity={0.22}
            strokeWidth={thickness}
            strokeDasharray={`${Math.max(100 - percent - gap, 0)} 100`}
            strokeDashoffset={-(percent + gap)}
          />
          <path
            d={arc}
            pathLength={100}
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeDasharray={`${percent} 100`}
            style={{
              filter: `drop-shadow(0 0 10px ${glowColor(color, 60)})`,
            }}
          />
        </svg>
        <div className="absolute inset-x-0 bottom-1 flex flex-col items-center">
          {label ? (
            <span className="text-xs text-muted-foreground">{label}</span>
          ) : null}
          <span className="text-2xl font-semibold tabular-nums tracking-tight">
            {percent}%
          </span>
        </div>
      </div>
      {legend ? (
        <figcaption className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
          {legend}
        </figcaption>
      ) : null}
    </figure>
  );
}
