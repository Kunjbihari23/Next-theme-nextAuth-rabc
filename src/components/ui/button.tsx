import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-transparent text-sm font-medium transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-out disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 outline-none focus-visible:border-ring/40 focus-visible:ring-ring/30 focus-visible:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive active:scale-[0.99]",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-lg shadow-brand-glow hover:bg-brand-hover hover:shadow-brand active:scale-[0.98] dark:shadow-brand-glow dark:hover:bg-brand-hover",
        destructive:
          "bg-destructive text-white shadow-sm shadow-destructive/20 hover:bg-destructive/90 focus-visible:ring-destructive/40",
        outline:
          "border-border! bg-card/75 text-foreground shadow-xs backdrop-blur-sm hover:border-primary/25 hover:bg-primary/10 hover:text-primary dark:border-white/10 dark:bg-white/5 dark:hover:border-primary/30 dark:hover:bg-primary/12 dark:hover:text-primary",
        secondary:
          "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/85 dark:hover:bg-secondary/75",
        ghost:
          "text-muted-foreground hover:bg-primary hover:text-primary-foreground dark:hover:bg-primary dark:hover:text-primary-foreground",
        // Remove / delete actions: red icon on a light red hover, never red on the purple ghost fill.
        "ghost-destructive":
          "text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/15",
        link: "text-primary underline-offset-4 hover:underline",
        // Table row actions: quiet tinted icons, colour only on hover.
        view: "text-info hover:bg-info/12 hover:text-info dark:hover:bg-info/18",
        edit: "text-warning hover:bg-warning/12 hover:text-warning dark:hover:bg-warning/18",
        delete:
          "text-destructive hover:bg-destructive/12 hover:text-destructive dark:hover:bg-destructive/18",
        pdf: "text-success hover:bg-success/12 hover:text-success dark:hover:bg-success/18",
        archive:
          "text-warning hover:bg-warning/12 hover:text-warning dark:hover:bg-warning/18",
      },
      size: {
        default: "h-10 px-4 py-2 has-[>svg]:px-3.5",
        sm: "h-9 gap-1.5 px-3.5 text-[0.8125rem] has-[>svg]:px-3",
        lg: "h-11 px-6 text-sm has-[>svg]:px-4.5",
        icon: "size-10",
        "icon-sm": "size-9",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

import { Loader2 } from "lucide-react";

export interface ButtonProps
  extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  loadingText?: string;
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  loadingText,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  const isIconSize =
    size === "icon" || size === "icon-sm" || size === "icon-lg";
  // Empty / missing loadingText → default copy (icon sizes stay spinner-only)
  const resolvedLoadingText = loadingText?.trim() || "Loading...";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
      disabled={loading || Boolean(props.disabled)}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <>
          <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
          {isIconSize ? (
            <span className="sr-only">{resolvedLoadingText}</span>
          ) : (
            <span>{resolvedLoadingText}</span>
          )}
        </>
      ) : (
        children
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
