import { cn } from "@/lib/utils";

/**
 * Columns of dots: each column's height is its value, dots get darker the
 * higher they sit. A calm alternative to bars for small, dense series.
 */
export function DotMatrixChart({
  values,
  rows = 7,
  color = "var(--chart-1)",
  ariaLabel,
  className,
}: {
  values: readonly number[];
  rows?: number;
  color?: string;
  ariaLabel: string;
  className?: string;
}) {
  const peak = Math.max(1, ...values);
  return (
    <figure className={cn("min-w-0", className)}>
      <div aria-hidden className="flex items-end justify-between gap-1">
        {values.map((v, col) => {
          const filled = Math.max(1, Math.round((v / peak) * rows));
          return (
            <div key={col} className="flex flex-col-reverse gap-1">
              {Array.from({ length: filled }, (_, row) => (
                <span
                  key={row}
                  className="size-2.5 rounded-full"
                  style={{
                    background: `color-mix(in oklab, ${color} ${35 + (row / rows) * 65}%, transparent)`,
                  }}
                />
              ))}
            </div>
          );
        })}
      </div>
      <figcaption className="sr-only">
        {ariaLabel}: {values.join(", ")}
      </figcaption>
    </figure>
  );
}
