"use client";

import { CustomToolTip } from "@/components/custom/CustomToolTip";
import { cn } from "@/lib/utils";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { TruncatedWithTooltipProps } from "./type";

/**
 * Shows {@link CustomToolTip} only when the element content is visually truncated.
 * Replaces native `title` attributes for themed tooltips.
 */
export function TruncatedWithTooltip({
  children,
  content,
  className,
  tooltipClassName,
  as: Tag = "span",
  side,
}: TruncatedWithTooltipProps) {
  const ref = useRef<HTMLElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  const tooltipText =
    content != null && String(content).trim() !== ""
      ? String(content)
      : typeof children === "string"
        ? children
        : null;

  const checkTruncation = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setIsTruncated(
      el.scrollWidth > el.clientWidth + 1 ||
        el.scrollHeight > el.clientHeight + 1,
    );
  }, []);

  useEffect(() => {
    checkTruncation();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(checkTruncation);
    ro.observe(el);
    return () => ro.disconnect();
  }, [checkTruncation, children, tooltipText]);

  const inner = (
    <Tag ref={ref as never} className={cn("min-w-0", className)}>
      {children}
    </Tag>
  );

  if (!tooltipText || !isTruncated) {
    return inner;
  }

  return (
    <CustomToolTip
      content={tooltipText}
      side={side}
      className={cn(
        "max-w-sm whitespace-normal text-left font-normal",
        tooltipClassName,
      )}
    >
      {inner}
    </CustomToolTip>
  );
}
