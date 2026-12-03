"use client";

import * as React from "react";
import { useState, type ReactNode } from "react";
import { Maximize2 } from "lucide-react";

import { ChartExpandProvider } from "@/components/charts/chart-expand-context";
import { GlobalModal } from "@/components/common/GlobalModal";
import { CustomToolTip } from "@/components/custom/CustomToolTip";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { GlobalCardProps } from "@/components/custom/types";

function asModalText(node: ReactNode, fallback = ""): string {
  if (node == null || typeof node === "boolean") return fallback;
  if (typeof node === "string" || typeof node === "number") return String(node);
  return fallback;
}

/**
 * A flexible, reusable Card component for consistent UI across the application.
 * Follows the project's premium design tokens (rounded-xl, border-border, etc.)
 */
export function GlobalCard({
  title,
  titleClassName = "",
  subtitle,
  subtitleClassName = "",
  icon,
  iconClassName = "",
  children,
  className,
  headerClassName,
  contentClassName,
  extraHeader,
  showHeaderBorder = true,
  expandable = false,
}: GlobalCardProps) {
  const hasHeader = title || subtitle || icon || extraHeader || expandable;
  // A caller's own top margin (e.g. `mt-0`) must replace all three defaults:
  // tailwind-merge only swaps `mt-4`, leaving `sm:mt-5 lg:mt-6` behind, so
  // cards meant to sit flush drifted 20–24px lower on wider screens.
  const ownsMarginTop = /(^|\s)([a-z0-9-]+:)*-?mt-/.test(className ?? "");
  const [open, setOpen] = useState(false);
  const modalTitle = asModalText(title, "Chart");
  const expandLabel =
    modalTitle !== "Chart" ? `Expand ${modalTitle}` : "Expand chart";

  return (
    <Card
      className={cn(
        !ownsMarginTop && "mt-4 sm:mt-5 lg:mt-6",
        "gap-0 overflow-hidden! border-white/40 p-0 shadow-lg dark:border-white/8",
        expandable && "overflow-visible!",
        className,
      )}
    >
      {hasHeader && (
        <CardHeader
          className={cn(
            "flex flex-col gap-4 p-5! sm:p-6! md:flex-row md:items-center md:justify-between md:gap-6",
            showHeaderBorder && "border-b border-border/80",
            headerClassName,
          )}
        >
          <div className="flex min-w-0 flex-1 flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
            {icon && (
              <div
                className={cn(
                  "flex items-center justify-center rounded-lg p-2.5",
                  iconClassName,
                )}
              >
                {icon}
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-1 text-left">
              {title && (
                <CardTitle
                  className={cn(
                    "text-lg font-semibold text-foreground sm:text-xl",
                    titleClassName,
                  )}
                >
                  {title}
                </CardTitle>
              )}
              {subtitle && (
                <CardDescription
                  className={cn(
                    "text-sm font-medium leading-6 text-muted-foreground",
                    subtitleClassName,
                  )}
                >
                  {subtitle}
                </CardDescription>
              )}
            </div>
          </div>
          {(extraHeader || expandable) && (
            <div className="flex w-full min-w-0 items-center justify-end gap-2 md:ml-1 md:w-auto md:shrink-0">
              {extraHeader}
              {expandable ? (
                <CustomToolTip content={expandLabel} side="left">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    className="shrink-0"
                    aria-label={expandLabel}
                    onClick={() => setOpen(true)}
                  >
                    <Maximize2 className="size-4" aria-hidden />
                  </Button>
                </CustomToolTip>
              ) : null}
            </div>
          )}
        </CardHeader>
      )}
      <CardContent
        className={cn(
          "p-4 sm:p-6",
          expandable && "overflow-visible",
          contentClassName,
        )}
      >
        {children}
      </CardContent>

      {expandable ? (
        <GlobalModal
          isOpen={open}
          onClose={() => setOpen(false)}
          title={modalTitle}
          description={asModalText(subtitle) || undefined}
          maxWidth="7xl"
          titleClassName="text-lg sm:text-xl"
          cardContentClassName="overflow-x-clip"
        >
          {open ? <ChartExpandProvider>{children}</ChartExpandProvider> : null}
        </GlobalModal>
      ) : null}
    </Card>
  );
}
