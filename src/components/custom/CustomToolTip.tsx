"use client";

import { ReactNode } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface CustomToolTipProps {
  /** The element that triggers the tooltip */
  children: ReactNode;
  /** The content to display inside the tooltip */
  content: ReactNode;
  /** The side where the tooltip should appear */
  side?: "top" | "right" | "bottom" | "left";
  /** How to align the tooltip relative to the trigger */
  align?: "start" | "center" | "end";
  /** Optional className for the tooltip content */
  className?: string;
  /** The delay in milliseconds before the tooltip appears */
  delayDuration?: number;
  /** Whether the tooltip should be open by default */
  defaultOpen?: boolean;
  /** Visual variant of the tooltip */
  variant?: "default" | "primary" | "success" | "error" | "info";
}

const variantStyles = {
  default: "bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-xl",
  primary: "bg-primary text-primary-foreground shadow-lg shadow-primary/20",
  success: "bg-green-600 text-white shadow-lg shadow-green-500/20",
  error:
    "bg-destructive text-destructive-foreground shadow-lg shadow-red-500/20",
  info: "bg-blue-600 text-white shadow-lg shadow-blue-500/20",
};

/**
 * A highly reusable and dynamic Tooltip component built on top of Radix UI.
 * Usage:
 * <CustomToolTip content="Delete item" variant="error">
 *   <Button>Trash</Button>
 * </CustomToolTip>
 */
export function CustomToolTip({
  children,
  content,
  side = "top",
  align = "center",
  className,
  delayDuration = 200,
  defaultOpen = false,
  variant = "default",
}: CustomToolTipProps) {
  if (!content) return <>{children}</>;

  return (
    <Tooltip delayDuration={delayDuration} defaultOpen={defaultOpen}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        side={side}
        align={align}
        className={cn(
          "px-3 py-1.5 font-medium tracking-tight text-xs border-none transition-all duration-200",
          variantStyles[variant],
          className,
        )}
        sideOffset={8}
      >
        <div className="flex items-center gap-1.5">{content}</div>
      </TooltipContent>
    </Tooltip>
  );
}
