/**
 * A tiny trend line for table rows. Plain SVG: forty chart instances in a
 * table would be slow, and this needs no axes, tooltip or animation.
 * Values are 0–100 (percentages); gaps (null) are skipped.
 */
export function Sparkline({
  points,
  width = 72,
  height = 22,
  className,
}: {
  points: (number | null)[];
  width?: number;
  height?: number;
  className?: string;
}) {
  const values = points.filter((p): p is number => p != null);
  if (values.length < 2) {
    return <span className="text-xs text-muted-foreground">-</span>;
  }
  const step = width / (values.length - 1);
  const y = (v: number) =>
    height - 2 - (Math.min(Math.max(v, 0), 100) / 100) * (height - 4);
  const path = values
    .map((v, i) => `${(i * step).toFixed(1)},${y(v).toFixed(1)}`)
    .join(" ");
  const last = values[values.length - 1];
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      aria-hidden
    >
      <polyline
        points={path}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={width} cy={y(last)} r={2} fill="currentColor" />
    </svg>
  );
}
