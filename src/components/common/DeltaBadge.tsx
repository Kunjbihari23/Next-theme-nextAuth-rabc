import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Change since the last period: "↑ 12%" in green or "↓ 2%" in red, with an
 * optional muted caption ("From last month").
 * `inverse` flips the colours for metrics where down is good (costs).
 */
export function DeltaBadge({
  value,
  caption,
  inverse = false,
  className,
}: {
  /** Percent change, e.g. 12 or -2.5. */
  value: number;
  caption?: string;
  inverse?: boolean;
  className?: string;
}) {
  const up = value >= 0;
  const good = inverse ? !up : up;
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium",
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex items-center gap-0.5 tabular-nums",
          good ? "text-success" : "text-destructive",
        )}
      >
        <Icon className="size-3" aria-hidden />
        <span className="sr-only">{up ? "+" : "-"}</span>
        {Math.abs(value)}%
      </span>
      {caption ? (
        <span className="text-muted-foreground">{caption}</span>
      ) : null}
    </span>
  );
}
