import {
  compactNumber,
  glowColor,
  niceScale,
} from "@/components/charts/chart-utils";
import { cn } from "@/lib/utils";

export interface BarDatum {
  label: string;
  value: number;
  /** Optional goal/projection drawn as a faint bar behind the value. */
  target?: number;
}

const barFill = (color: string) => ({
  background: `linear-gradient(to bottom, ${color}, color-mix(in oklab, ${color} 18%, transparent))`,
  boxShadow: `inset 0 1px 0 rgb(255 255 255 / 0.25), 0 -6px 24px -8px ${glowColor(color, 70)}`,
});

/**
 * Glowing vertical bars. Handles negative values (they hang below a zero
 * line in the destructive colour) and an optional faint `target` per bar.
 * `values="inside"` prints each value inside its bar, otherwise on hover.
 */
export function BarChart({
  data,
  height = 200,
  showAxis = true,
  values = "hover",
  color = "var(--chart-1)",
  valueFormatter = (v) => v.toLocaleString(),
  ariaLabel,
  className,
}: {
  data: readonly BarDatum[];
  height?: number;
  showAxis?: boolean;
  values?: "hover" | "inside" | "none";
  color?: string;
  valueFormatter?: (value: number) => string;
  ariaLabel: string;
  className?: string;
}) {
  const peak = Math.max(
    0,
    ...data.map((d) => Math.max(d.value, d.target ?? 0)),
  );
  const low = Math.min(0, ...data.map((d) => d.value));
  const scale = showAxis && low === 0 ? niceScale(peak, 4) : null;
  const top = scale?.max ?? peak * 1.1;
  const range = top - low || 1;
  const zero = (top / range) * 100; // % from the top where 0 sits
  const pct = (v: number) => (Math.abs(v) / range) * 100;

  return (
    <figure className={cn("min-w-0", className)}>
      <div className="flex gap-3" style={{ height }}>
        {scale ? (
          <div
            aria-hidden
            className="relative w-8 shrink-0 text-right text-[11px] tabular-nums text-muted-foreground"
          >
            {scale.ticks.map((tick) => (
              <span
                key={tick}
                className="absolute right-0 -translate-y-1/2"
                style={{ top: `${100 - (tick / top) * 100}%` }}
              >
                {compactNumber(tick)}
              </span>
            ))}
          </div>
        ) : null}

        <div
          aria-hidden
          className="relative flex min-w-0 flex-1 items-stretch gap-[6%]"
        >
          {scale?.ticks.map((tick) => (
            <span
              key={tick}
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-border/70"
              style={{ top: `${100 - (tick / top) * 100}%` }}
            />
          ))}
          {low < 0 ? (
            <span
              className="pointer-events-none absolute inset-x-0 border-t border-border"
              style={{ top: `${zero}%` }}
            />
          ) : null}

          {data.map((d) => {
            const negative = d.value < 0;
            const fill = negative ? "var(--destructive)" : color;
            return (
              <div key={d.label} className="group relative min-w-0 flex-1">
                {d.target != null ? (
                  <span
                    className="absolute inset-x-0 rounded-t-xl"
                    style={{
                      bottom: `${100 - zero}%`,
                      height: `${pct(d.target)}%`,
                      background: `color-mix(in oklab, ${color} 22%, transparent)`,
                    }}
                  />
                ) : null}
                <span
                  className={cn(
                    "absolute inset-x-0 flex justify-center transition-[filter] duration-200 group-hover:brightness-125",
                    negative ? "rounded-b-xl" : "rounded-t-xl",
                  )}
                  style={{
                    ...(negative
                      ? { top: `${zero}%` }
                      : { bottom: `${100 - zero}%` }),
                    height: `${Math.max(pct(d.value), 1.5)}%`,
                    ...barFill(fill),
                  }}
                >
                  {values === "inside" ? (
                    <span
                      className={cn(
                        "absolute text-[11px] font-medium whitespace-nowrap text-white tabular-nums",
                        negative ? "bottom-2" : "top-2",
                      )}
                    >
                      {valueFormatter(d.value)}
                    </span>
                  ) : null}
                  {values === "hover" ? (
                    <span className="absolute -top-7 rounded-lg border border-border/70 bg-popover px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-popover-foreground tabular-nums opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                      {valueFormatter(d.value)}
                    </span>
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div aria-hidden className="mt-2 flex gap-3">
        {scale ? <span className="w-8 shrink-0" /> : null}
        <div className="flex min-w-0 flex-1 gap-[6%]">
          {data.map((d) => (
            <span
              key={d.label}
              className="min-w-0 flex-1 truncate text-center text-[11px] text-muted-foreground"
            >
              {d.label}
            </span>
          ))}
        </div>
      </div>

      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <th scope="row">{d.label}</th>
              <td>{valueFormatter(d.value)}</td>
              {d.target != null ? <td>{valueFormatter(d.target)}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
