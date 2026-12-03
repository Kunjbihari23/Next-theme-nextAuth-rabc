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
          "border-red-500/20 bg-red-600 text-white shadow-sm shadow-red-500/20 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500 focus-visible:!ring-red-500",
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
        view: "border-sky-200 bg-sky-50 text-sky-700 shadow-xs hover:border-sky-300 hover:bg-sky-100 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-300 dark:hover:bg-sky-900/50",
        edit: "border-amber-200 bg-amber-50 text-amber-700 shadow-xs hover:border-amber-300 hover:bg-amber-100 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-900/50",
        delete:
          "border-red-200 bg-red-50 text-red-700 shadow-xs hover:border-red-300 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-900/50",
        pdf: "border-emerald-200 bg-emerald-50 text-emerald-700 shadow-xs hover:border-emerald-300 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/50",
        archive:
          "border-orange-200 bg-orange-50 text-orange-700 shadow-xs hover:border-orange-300 hover:bg-orange-100 dark:border-orange-900 dark:bg-orange-950/50 dark:text-orange-300 dark:hover:bg-orange-900/50",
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
