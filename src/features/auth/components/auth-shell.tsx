import { AppLogo } from "@/components/brand/AppLogo";
import { ThemeCustomizer } from "@/components/common/ThemeCustomizer";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import type { ReactNode } from "react";

/** Full-page frame for the public auth pages: aura, logo, card, theme controls. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate min-h-svh overflow-hidden">
      <div aria-hidden className="aura">
        <div className="aura-layer aura-layer-1" />
        <div className="aura-layer aura-layer-2" />
        <div className="aura-grain" />
      </div>
      <div className="absolute top-4 right-4 z-10 flex items-center gap-1">
        <ThemeCustomizer />
        <ThemeToggle />
      </div>
      <main className="relative flex min-h-svh flex-col items-center justify-center gap-6 px-4 py-10">
        <AppLogo withName />
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}

/** Card used by every auth form: title, subtitle, body. */
export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="panel-surface space-y-5 p-6 backdrop-blur-sm">
      <header className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {subtitle ? (
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        ) : null}
      </header>
      {children}
      {footer ? (
        <div className="text-center text-sm text-muted-foreground">
          {footer}
        </div>
      ) : null}
    </section>
  );
}
