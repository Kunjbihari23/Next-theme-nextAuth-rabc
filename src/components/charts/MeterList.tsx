import { glowColor } from "@/components/charts/chart-utils";
import { cn } from "@/lib/utils";

/**
 * Thin rounded progress bar. `striped` adds a diagonal hatch; the fill
 * glows faintly in its colour.
 */
export function MeterBar({
  value,
  max = 100,
  color = "var(--chart-1)",
  striped = false,
  size = "sm",
  label,
  className,
}: {
  value: number;
  max?: number;
  color?: string;
  striped?: boolean;
  size?: "xs" | "sm" | "md";
  /** Accessible name; without it the bar is decorative. */
  label?: string;
  className?: string;
}) {
  const percent = Math.min(Math.max(value / (max || 1), 0), 1) * 100;
  return (
    <div
      {...(label
        ? {
            role: "meter",
            "aria-label": label,
            "aria-valuenow": value,
            "aria-valuemin": 0,
            "aria-valuemax": max,
          }
        : { "aria-hidden": true })}
      className={cn(
        "w-full overflow-hidden rounded-full bg-muted/70 dark:bg-white/6",
        size === "xs" ? "h-1" : size === "sm" ? "h-1.5" : "h-2.5",
        className,
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700 ease-out",
          striped && "bg-stripes",
        )}
        style={{
          width: `${percent}%`,
          backgroundColor: color,
          boxShadow: `0 0 10px ${glowColor(color, 55)}`,
        }}
      />
    </div>
  );
}

export interface MeterItem {
  key: string;
  label: string;
  value: number;
  color?: string;
}

/**
 * Ranked list: label and value on one line, a meter under it.
 * `max` defaults to the biggest value; `showMax` prints "215/426".
 */
export function MeterList({
  items,
  max,
  showMax = false,
  striped = false,
  size = "sm",
  valueFormatter = (v) => v.toLocaleString(),
  ariaLabel,
  className,
}: {
  items: readonly MeterItem[];
  max?: number;
  showMax?: boolean;
  striped?: boolean;
  size?: "xs" | "sm" | "md";
  valueFormatter?: (value: number) => string;
  ariaLabel: string;
  className?: string;
}) {
  const top = max ?? Math.max(1, ...items.map((i) => i.value));
  return (
    <ul aria-label={ariaLabel} className={cn("space-y-3.5", className)}>
      {items.map((item) => (
        <li key={item.key} className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-3 text-xs">
            <span className="truncate text-muted-foreground">{item.label}</span>
            <span className="font-medium tabular-nums text-foreground">
              {valueFormatter(item.value)}
              {showMax ? (
                <span className="text-muted-foreground">
                  /{valueFormatter(top)}
                </span>
              ) : null}
            </span>
          </div>
          <MeterBar
            value={item.value}
            max={top}
            color={item.color}
            striped={striped}
            size={size}
          />
        </li>
      ))}
    </ul>
  );
}
