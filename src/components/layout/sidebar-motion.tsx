"use client";

/**
 * "Liquid" sidebar motion used by AppSidebar:
 * - the active pill slides between items on a slightly bouncy spring,
 * - the active icon pops,
 * - submenus spring open and their items slide in one after another,
 * - the chevron turns on a spring, items squish a little when pressed.
 * AppProviders sets <MotionConfig reducedMotion="user">, so users who turn
 * motion off get none of this.
 */
import type { ReactNode } from "react";
import { AnimatePresence, motion, type Transition } from "motion/react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const PILL_SPRING: Transition = {
  type: "spring",
  bounce: 0.35,
  duration: 0.55,
};
const SUBMENU_SPRING: Transition = {
  type: "spring",
  bounce: 0.15,
  duration: 0.4,
};
const CHEVRON_SPRING: Transition = {
  type: "spring",
  bounce: 0.4,
  duration: 0.45,
};
const ICON_POP_SPRING: Transition = {
  type: "spring",
  bounce: 0.55,
  duration: 0.55,
};

/** Classes for an active item: the sliding pill paints the fill. */
export const liquidActiveClass =
  "relative isolate bg-transparent text-primary-foreground shadow-none hover:bg-transparent hover:text-primary-foreground dark:hover:bg-transparent active:scale-[0.97]";

/** Classes added to an idle item: stacking for the pill + press squish. */
export const liquidIdleClass = "relative isolate active:scale-[0.97]";

/**
 * Pill that slides to whichever item renders it with the same layoutId.
 * "solid" fills with the primary colour (pair with liquidActiveClass);
 * "soft" is a light primary tint for lists that mark the active item softly
 * (pair with liquidSoftActiveClass).
 */
export function LiquidPill({
  layoutId,
  tone = "solid",
}: {
  layoutId: string;
  tone?: "solid" | "soft";
}) {
  return (
    <motion.span
      layoutId={layoutId}
      transition={PILL_SPRING}
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 rounded-[inherit]",
        tone === "solid" ? "bg-primary shadow-brand-glow" : "bg-primary/10",
      )}
    />
  );
}

/** Classes for an active item under a soft pill. */
export const liquidSoftActiveClass =
  "relative isolate bg-transparent text-primary hover:bg-transparent hover:text-primary active:scale-[0.97]";

/** Icon that pops when its item becomes active. */
export function PopIcon({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  return (
    <motion.span
      key={String(active)}
      className="inline-flex shrink-0"
      initial={active ? { scale: 0.55, rotate: -12 } : false}
      animate={{ scale: 1, rotate: 0 }}
      transition={ICON_POP_SPRING}
    >
      {children}
    </motion.span>
  );
}

export function SpringChevron({
  open,
  className,
}: {
  open: boolean;
  className?: string;
}) {
  return (
    <motion.span
      className="inline-flex shrink-0"
      initial={false}
      animate={{ rotate: open ? 90 : 0 }}
      transition={CHEVRON_SPRING}
      aria-hidden
    >
      <ChevronRight className={className} />
    </motion.span>
  );
}

/** Submenu that springs open/closed; put LiquidSubmenuItem around each child. */
export function LiquidSubmenu({
  open,
  id,
  className,
  children,
}: {
  open: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          key="submenu"
          className="overflow-hidden"
          initial="closed"
          animate="open"
          exit="closed"
          variants={{
            open: {
              height: "auto",
              opacity: 1,
              transition: {
                ...SUBMENU_SPRING,
                staggerChildren: 0.045,
                delayChildren: 0.06,
              },
            },
            closed: { height: 0, opacity: 0, transition: SUBMENU_SPRING },
          }}
        >
          <div id={id} className={cn(className)}>
            {children}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function LiquidSubmenuItem({ children }: { children: ReactNode }) {
  return (
    <motion.div
      variants={{
        open: { opacity: 1, x: 0 },
        closed: { opacity: 0, x: -10 },
      }}
      transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
}
