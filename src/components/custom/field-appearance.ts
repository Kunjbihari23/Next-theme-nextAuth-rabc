import { cn } from "@/lib/utils";

export type FieldAppearance = "default" | "embedded";

const inputAppearance: Record<FieldAppearance, string> = {
  embedded:
    "rounded-2xl border border-border/85 bg-input/88 px-4 py-2.5 text-foreground shadow-xs placeholder:text-muted-foreground/80 focus-visible:border-primary/35 focus-visible:ring-primary/15 dark:border-white/8 dark:bg-card/88 dark:shadow-none",
  default:
    "rounded-xl border-border/80 bg-input/95 py-2.5 text-foreground shadow-none transition-colors focus-visible:border-primary/40 focus-visible:ring-primary/20",
};

const textareaAppearance: Record<FieldAppearance, string> = {
  embedded:
    "rounded-2xl border border-border/85 bg-input/88 px-4 py-3 text-foreground shadow-xs placeholder:text-muted-foreground/80 focus-visible:border-primary/35 focus-visible:ring-primary/15 dark:border-white/8 dark:bg-card/88 dark:shadow-none",
  default:
    "min-h-25 rounded-xl border-border/80 bg-input/95 text-foreground shadow-none transition-colors focus-visible:border-primary/40 focus-visible:ring-primary/20",
};

/**
 * Popover triggers (select, date, time) are outline Buttons. This undoes the
 * outline variant's frosted look (white/5 fill in dark, blur, solid border,
 * hover tint) so they match a default CustomInput in both themes.
 * Disabled: Button sets pointer-events-none, which hides any cursor; turn
 * hover back on (a disabled button still ignores clicks) to show not-allowed.
 */
export const fieldTriggerClassName =
  "rounded-xl border-border/80! bg-input/95 shadow-none backdrop-blur-none hover:bg-input/95 focus-visible:border-primary/40! focus-visible:ring-primary/20 active:scale-100 dark:bg-input/30 dark:hover:bg-input/30 disabled:pointer-events-auto disabled:cursor-not-allowed";

export const fieldErrorClassName =
  "border-destructive/60 ring-destructive/15 focus-visible:border-destructive focus-visible:ring-destructive/20";

export function getFieldInputClassName(
  appearance: FieldAppearance = "default",
  options?: { className?: string; error?: boolean },
) {
  return cn(
    "h-11",
    inputAppearance[appearance],
    options?.error && fieldErrorClassName,
    options?.className,
  );
}

export function getFieldTextareaClassName(
  appearance: FieldAppearance = "default",
  options?: { className?: string; error?: boolean },
) {
  return cn(
    textareaAppearance[appearance],
    options?.error && fieldErrorClassName,
    options?.className,
  );
}
