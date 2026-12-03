import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Dashboard widget shell: soft rounded card, title on the left, one round
 * action on the right (open link or any control), content below.
 * Follows the Style setting (glow / soft / flat) through .panel-surface.
 */
export function WidgetCard({
  title,
  icon,
  href,
  openLabel,
  action,
  children,
  className,
  contentClassName,
}: {
  title: ReactNode;
  /** Optional round icon badge before the title. */
  icon?: ReactNode;
  /** Renders a round ↗ link to the full page. */
  href?: string;
  /** Accessible name for the ↗ link, e.g. "Open earnings". */
  openLabel?: string;
  /** Any control for the header's right side (pills, select…). */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  return (
    <section
      className={cn(
        "panel-surface relative flex min-w-0 flex-col overflow-hidden rounded-3xl p-5",
        className,
      )}
    >
      <header className="flex min-h-9 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          {icon}
          <h2 className="truncate text-base font-medium tracking-tight text-foreground">
            {title}
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {action}
          {href ? (
            <RoundLink href={href} label={openLabel ?? String(title)} />
          ) : null}
        </div>
      </header>
      <div
        className={cn("mt-4 flex min-h-0 flex-1 flex-col", contentClassName)}
      >
        {children}
      </div>
    </section>
  );
}

/** Round ↗ button that opens the widget's full page. */
export function RoundLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="inline-flex size-9 items-center justify-center rounded-full border border-border/70 bg-background/60 text-muted-foreground transition-colors outline-none hover:border-primary/40 hover:bg-brand-light hover:text-brand focus-visible:ring-2 focus-visible:ring-ring/50 dark:bg-white/4"
    >
      <ArrowUpRight className="size-4" aria-hidden />
    </Link>
  );
}

/** Round tinted icon badge used in widget and KPI headers. */
export function IconBadge({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-light text-brand ring-4 ring-brand-light [&_svg]:size-4.5",
        className,
      )}
    >
      {children}
    </span>
  );
}
