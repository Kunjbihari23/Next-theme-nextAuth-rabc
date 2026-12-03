"use client";

import { TooltipProvider } from "@/components/ui/tooltip";
import { AppToaster } from "@/components/ui/app-toaster";
import QueryProvider from "@/providers/QueryProvider";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import { DEFAULT_THEME_MODE, THEME_MODE_KEY } from "@/lib/theme-settings";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import type { ReactNode } from "react";

/** Every client provider, once. i18n is added by the root layout (server). */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <NuqsAdapter>
      <QueryProvider>
        <ThemeProvider
          attribute="class"
          defaultTheme={DEFAULT_THEME_MODE}
          storageKey={THEME_MODE_KEY}
          enableSystem
        >
          <MotionConfig reducedMotion="user">
            <TooltipProvider delayDuration={200}>
              {children}
              <AppToaster />
            </TooltipProvider>
          </MotionConfig>
        </ThemeProvider>
      </QueryProvider>
    </NuqsAdapter>
  );
}
