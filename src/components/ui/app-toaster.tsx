"use client";

import { useTheme } from "next-themes";
import { Toaster } from "sonner";

const glassToast =
  "!border-border/50 !bg-background !text-foreground shadow-lg [&_[data-title]]:!text-foreground [&_[data-description]]:!text-muted-foreground";

const glassClose =
  "!cursor-pointer !border-border/60 !bg-background !text-foreground hover:!bg-muted/80 hover:!border-border";

/**
 * Theme-aware Sonner toaster with solid tinted surfaces (opaque so they stay readable over dialog scrims) (matches success/warning/error).
 *
 * `pointer-events-auto`: Radix Sheet/Dialog sets body `pointer-events: none` while
 * open - toaster is outside that tree, so without this toast X is dead and clicks
 * fall through onto sheet controls.
 */
export function AppToaster() {
  const { resolvedTheme } = useTheme();
  // The maintenance screen covers the app: no error toasts over it.

  return (
    <Toaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="top-right"
      // Sit below the app header (h-14 + shell margin) so toasts never cover it.
      offset={{ top: 76, right: 20 }}
      mobileOffset={{ top: 68, right: 12, left: 12 }}
      duration={5000}
      closeButton
      richColors
      className="!pointer-events-auto"
      toastOptions={{
        classNames: {
          toast: `${glassToast} !pointer-events-auto`,
          default: glassToast,
          closeButton: glassClose,
          error:
            "!border-destructive/40 !bg-[color-mix(in_oklab,var(--destructive)_8%,var(--background))] !text-destructive dark:!border-red-400/45 dark:!bg-[color-mix(in_oklab,var(--color-red-400)_12%,var(--background))] dark:!text-red-400 [&_[data-title]]:!text-destructive dark:[&_[data-title]]:!text-red-400 [&_[data-description]]:!text-destructive/90 dark:[&_[data-description]]:!text-red-400/90 [&_[data-icon]]:!text-destructive dark:[&_[data-icon]]:!text-red-400",
          success:
            "!border-emerald-500/40 !bg-[color-mix(in_oklab,var(--color-emerald-500)_12%,var(--background))] !text-emerald-700 dark:!text-emerald-400 [&_[data-title]]:!text-emerald-700 dark:[&_[data-title]]:!text-emerald-400 [&_[data-description]]:!text-emerald-700/90 dark:[&_[data-description]]:!text-emerald-400/90",
          warning:
            "!border-amber-500/40 !bg-[color-mix(in_oklab,var(--color-amber-500)_12%,var(--background))] !text-amber-800 dark:!border-amber-400/45 dark:!bg-[color-mix(in_oklab,var(--color-amber-400)_14%,var(--background))] dark:!text-amber-300 [&_[data-title]]:!text-amber-800 dark:[&_[data-title]]:!text-amber-300 [&_[data-description]]:!text-amber-800/90 dark:[&_[data-description]]:!text-amber-300/90 [&_[data-icon]]:!text-amber-700 dark:[&_[data-icon]]:!text-amber-300",
          info: "!border-sky-500/40 !bg-[color-mix(in_oklab,var(--color-sky-500)_10%,var(--background))] !text-sky-800 dark:!border-sky-400/45 dark:!bg-[color-mix(in_oklab,var(--color-sky-400)_14%,var(--background))] dark:!text-sky-300 [&_[data-title]]:!text-sky-800 dark:[&_[data-title]]:!text-sky-300 [&_[data-description]]:!text-sky-800/90 dark:[&_[data-description]]:!text-sky-300/90 [&_[data-icon]]:!text-sky-700 dark:[&_[data-icon]]:!text-sky-300",
        },
      }}
    />
  );
}
