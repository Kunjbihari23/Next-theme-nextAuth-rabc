"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { CustomToolTipProps } from "./types";

const variantStyles = {
  default: "shadow-lg ring-1 ring-black/[0.04] dark:ring-white/[0.06]",
  primary:
    "border-transparent bg-primary text-primary-foreground shadow-lg shadow-primary/15",
  success:
    "border-transparent bg-emerald-600 text-white shadow-lg shadow-emerald-600/20",
  error:
    "border-transparent bg-destructive text-destructive-foreground shadow-lg shadow-destructive/20",
  info: "border-transparent bg-sky-600 text-white shadow-lg shadow-sky-600/20",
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
          "px-2.5 py-1.5 text-xs font-medium leading-snug tracking-normal transition-opacity duration-150",
          variantStyles[variant],
          className,
        )}
        sideOffset={6}
      >
        {content}
      </TooltipContent>
    </Tooltip>
  );
}
