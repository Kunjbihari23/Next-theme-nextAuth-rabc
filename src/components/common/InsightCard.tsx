"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Sparkles } from "lucide-react";
import { RoundLink } from "@/components/common/WidgetCard";
import { cn } from "@/lib/utils";

/**
 * Highlight card: brand glow over a dot grid, a tag chip, and short insights
 * that rotate every few seconds (paused on hover/focus and with reduced
 * motion). Dots switch insights by hand.
 */
export function InsightCard({
  tag,
  insights,
  href,
  openLabel,
  showLabel,
  intervalMs = 6000,
  className,
}: {
  tag: string;
  insights: string[];
  href?: string;
  openLabel?: string;
  /** Accessible name for a dot, e.g. (n) => `Show insight ${n}`. */
  showLabel: (n: number) => string;
  intervalMs?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const count = insights.length;

  useEffect(() => {
    if (paused || reduced || count < 2) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % count),
      intervalMs,
    );
    return () => window.clearInterval(id);
  }, [paused, reduced, count, intervalMs]);

  return (
    <section
      className={cn(
        "panel-surface relative isolate flex min-h-56 flex-col overflow-hidden rounded-3xl p-5",
        className,
      )}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_100%_100%,color-mix(in_oklab,var(--brand)_70%,transparent),color-mix(in_oklab,var(--brand)_22%,transparent)_45%,transparent_72%)] opacity-90"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 [mask-image:radial-gradient(90%_80%_at_80%_90%,black,transparent)] bg-[linear-gradient(to_right,color-mix(in_oklab,var(--foreground)_10%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--foreground)_10%,transparent)_1px,transparent_1px)] bg-[size:28px_28px]"
      />

      <span className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-primary/30 bg-background/40 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur-sm">
        <Sparkles className="size-3.5 text-primary" aria-hidden />
        {tag}
      </span>

      <div className="mt-auto pt-8">
        {count > 1 ? (
          <div className="mb-3 flex gap-1.5">
            {insights.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={showLabel(i + 1)}
                aria-current={i === index ? "true" : undefined}
                onClick={() => setIndex(i)}
                className={cn(
                  "h-1.5 rounded-full transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  i === index
                    ? "w-4 bg-foreground"
                    : "w-1.5 bg-foreground/35 hover:bg-foreground/60",
                )}
              />
            ))}
          </div>
        ) : null}
        <div className="flex items-end justify-between gap-4">
          <div aria-live="polite" className="min-h-[3.75rem] max-w-sm">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={index}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="text-lg leading-snug font-medium tracking-tight text-foreground"
              >
                {insights[index]}
              </motion.p>
            </AnimatePresence>
          </div>
          {href ? <RoundLink href={href} label={openLabel ?? tag} /> : null}
        </div>
      </div>
    </section>
  );
}
