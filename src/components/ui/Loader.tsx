"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface LoaderProps {
  message?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  variant?: "page" | "inline" | "table";
}

const wrapperMap: Record<NonNullable<LoaderProps["variant"]>, string> = {
  page: "flex min-h-[60dvh] w-full items-center justify-center",
  inline: "flex items-center justify-center py-6",
  table: "flex items-center justify-center py-10",
};

const traceSize: Record<NonNullable<LoaderProps["size"]>, string> = {
  sm: "1.75rem",
  md: "2.5rem",
  lg: "3.25rem",
};

/**
 * Branded loader: a segment chasing round a rounded square (see .loader-trace
 * in globals.css). Colours follow the theme palette; slows down with
 * reduced motion. Use <Spinner /> for buttons and tight inline spots.
 */
export default function Loader({
  message = "Loading...",
  size = "lg",
  className = "",
  variant = "page",
}: LoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(wrapperMap[variant], className)}
    >
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <TraceMark size={traceSize[size]} />
        {message ? (
          <p className="text-sm">{message}</p>
        ) : (
          <span className="sr-only">Loading</span>
        )}
      </div>
    </div>
  );
}

function TraceMark({ size }: { size: string }) {
  const square = {
    x: 4,
    y: 4,
    width: 40,
    height: 40,
    rx: 13,
    pathLength: 100,
    fill: "none",
    strokeWidth: 4,
    strokeLinecap: "round" as const,
  };
  return (
    <svg
      viewBox="0 0 48 48"
      className="loader-trace"
      style={{ "--loader-size": size } as CSSProperties}
      aria-hidden
    >
      <rect {...square} className="lt-track" />
      <rect {...square} className="lt-tail" />
      <rect {...square} className="lt-head" />
      <rect x={18} y={18} width={12} height={12} rx={4} className="lt-core" />
    </svg>
  );
}

/** Small ring spinner in the current text colour (buttons, selects, inline). */
export function Spinner({
  size = "1.25rem",
  thickness = "2.5px",
  className,
}: {
  size?: string;
  thickness?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn("loader-ring inline-block", className)}
      style={
        {
          "--loader-size": size,
          "--loader-thickness": thickness,
        } as CSSProperties
      }
    />
  );
}
