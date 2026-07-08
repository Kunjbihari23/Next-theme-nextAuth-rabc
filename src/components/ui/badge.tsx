import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border px-2.5 py-1 text-xs font-semibold w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 transition-all duration-200 overflow-hidden",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground border-transparent hover:bg-primary/90",
        secondary:
          "bg-secondary text-secondary-foreground border-transparent hover:bg-secondary/90",
        destructive:
          "bg-destructive text-destructive-foreground border-transparent hover:bg-destructive/90",
        outline:
          "bg-transparent text-foreground border-border hover:bg-accent hover:text-accent-foreground",
        status: "border-transparent", // No default background/text for status badges
      },
      statusColor: {
        red: "bg-status-red-bg text-status-red-text border-status-red-text/10",
        green:
          "bg-status-green-bg text-status-green-text border-status-green-text/10",
        blue: "bg-status-blue-bg text-status-blue-text border-status-blue-text/10",
        yellow:
          "bg-status-yellow-bg text-status-yellow-text border-status-yellow-text/10",
        emerald:
          "bg-status-green-bg text-status-green-text border-status-green-text/10",
        slate:
          "bg-status-slate-bg text-status-slate-text border-status-slate-text/10",
        orange:
          "!bg-status-orange-bg !text-status-orange-text !border-status-orange-text/10",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export type BadgeStatusColor =
  | "red"
  | "green"
  | "blue"
  | "yellow"
  | "emerald"
  | "slate"
  | "orange";

export interface BadgeProps
  extends
    Omit<React.ComponentProps<"span">, "color">,
    VariantProps<typeof badgeVariants> {
  asChild?: boolean;
  statusColor?: BadgeStatusColor;
  customBg?: string;
  customText?: string;
}

function Badge({
  className,
  variant,
  statusColor,
  asChild = false,
  customBg,
  customText,
  style,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot : "span";

  const isCustom = !!customBg;
  const hasStatusColor = !!statusColor;

  // Exclusive variant selection: custom or statusColor overrides default variant
  const finalVariant = isCustom || hasStatusColor ? "status" : variant;

  const finalStyle = {
    ...style,
    ...(customBg ? { backgroundColor: customBg } : {}),
    ...(customText ? { color: customText } : {}),
  };

  return (
    <Comp
      data-slot="badge"
      className={cn(
        badgeVariants({
          variant: finalVariant,
          statusColor: isCustom ? undefined : statusColor,
        }),
        className,
      )}
      style={finalStyle}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
