"use client";

import { cn } from "@/lib/utils";
import { DetailSectionProps } from "./type";

/**
 * Reusable section component for detail pages
 * Provides consistent card layout with optional header
 */
export function DetailSection({
  title,
  subtitle,
  icon,
  actions,
  children,
  className,
  contentClassName,
  headerClassName,
}: DetailSectionProps) {
  const hasHeader = title || subtitle || icon || actions;

  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card shadow-sm",
        className,
      )}
    >
      {hasHeader && (
        <div
          className={cn(
            "p-4 sm:p-6 border-b border-border/50",
            headerClassName,
          )}
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {icon}
            {title && (
              <h2 className="min-w-0 flex-1 wrap-break-word text-lg font-semibold leading-snug text-foreground sm:text-xl">
                {title}
              </h2>
            )}
            {actions ? (
              <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
                {actions}
              </div>
            ) : null}
          </div>
          {subtitle && (
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
      )}

      <div className={cn("p-4 sm:p-6", contentClassName)}>{children}</div>
    </div>
  );
}
