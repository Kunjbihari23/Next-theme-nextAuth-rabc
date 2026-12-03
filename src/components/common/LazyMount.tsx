"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type LazyMountProps = {
  /** Render immediately, skipping the observer (first screenful, print/export). */
  eager?: boolean;
  /** Placeholder height so the scrollbar is roughly right before mounting. */
  minHeight?: number;
  className?: string;
  children: ReactNode;
};

/**
 * Mounts its children the first time the placeholder comes near the viewport,
 * then keeps them mounted.
 *
 * For lists whose items are expensive to render once (KaTeX in `AnswerText`
 * runs synchronously per math chunk), not expensive to keep. Mount-once, never
 * unmount - expanded/collapsed state and any user edits survive scrolling.
 */
export default function LazyMount({
  eager = false,
  minHeight = 140,
  className,
  children,
}: LazyMountProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(eager);

  useEffect(() => {
    if (seen) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setSeen(true);
      },
      { rootMargin: "200% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [seen]);

  return (
    <div
      ref={ref}
      className={className}
      style={seen ? undefined : { minHeight }}
    >
      {seen ? children : null}
    </div>
  );
}
