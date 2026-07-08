import * as React from "react";
import { cn } from "@/lib/utils";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

interface GlobalCardProps {
  title?: React.ReactNode;
  titleClassName?: string;
  subtitle?: React.ReactNode;
  subtitleClassName?: string;
  icon?: React.ReactNode;
  iconClassName?: string;
  children: React.ReactNode;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  extraHeader?: React.ReactNode;
  showHeaderBorder?: boolean;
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
}: GlobalCardProps) {
  const hasHeader = title || subtitle || icon || extraHeader;

  return (
    <Card
      className={cn(
        "mt-6 overflow-hidden border-border bg-card shadow-none p-0 gap-0",
        className,
      )}
    >
      {hasHeader && (
        <CardHeader
          className={cn(
            "!p-3 flex md:flex-row flex-col md:items-center md:justify-between space-y-0",
            showHeaderBorder && "border-b border-border",
            headerClassName,
          )}
        >
          <div className="flex flex-row items-center gap-4 flex-1 min-w-0">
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
            <div className="flex flex-col gap-1 text-left min-w-0 flex-1">
              {title && (
                <CardTitle
                  className={cn(
                    "text-xl font-bold text-foreground",
                    titleClassName,
                  )}
                >
                  {title}
                </CardTitle>
              )}
              {subtitle && (
                <CardDescription
                  className={cn(
                    "text-sm font-medium text-muted-foreground/80",
                    subtitleClassName,
                  )}
                >
                  {subtitle}
                </CardDescription>
              )}
            </div>
          </div>
          {extraHeader && (
            <div className="flex w-full shrink-0 items-center justify-end md:ml-1 md:w-auto">
              {extraHeader}
            </div>
          )}
        </CardHeader>
      )}
      <CardContent className={cn("p-4", contentClassName)}>
        {children}
      </CardContent>
    </Card>
  );
}
