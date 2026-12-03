"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type SwitchProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "checked" | "onChange" | "role"
> & {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

function Switch({
  className,
  checked = false,
  onCheckedChange,
  disabled,
  ...props
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-state={checked ? "checked" : "unchecked"}
      disabled={disabled}
      className={cn(
        "peer inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full px-0.5 transition-all outline-none",
        "focus-visible:ring-[3px] focus-visible:ring-primary/25",
        "disabled:cursor-not-allowed disabled:opacity-50",
        checked
          ? "border border-primary bg-primary shadow-sm"
          : // Neutral off track: never the theme `secondary`, which can be a bright
            // colour (e.g. green) and make the off state look switched on.
            "border border-border/80 bg-foreground/10 shadow-inner",
        className,
      )}
      onClick={() => onCheckedChange?.(!checked)}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none block size-6 rounded-full shadow-md ring-0 transition-transform duration-200",
          checked
            ? "translate-x-5 bg-primary-foreground"
            : "translate-x-0 bg-foreground/70",
        )}
      />
    </button>
  );
}

export { Switch };
