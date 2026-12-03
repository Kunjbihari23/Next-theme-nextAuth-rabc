import { useEffect } from "react";

const CALENDAR_POPOVER_IGNORE_SELECTORS = [
  "[data-calendar-popover]",
  "[data-calendar-caption-dropdown]",
] as const;

export function shouldIgnoreScrollClose(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;

  return CALENDAR_POPOVER_IGNORE_SELECTORS.some((selector) =>
    target.closest(selector),
  );
}

/** Closes a popover when the page or any scroll parent moves. */
export function useCloseOnScroll(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;

    const handleScroll = (event: Event) => {
      if (shouldIgnoreScrollClose(event.target)) {
        return;
      }
      onClose();
    };

    window.addEventListener("scroll", handleScroll, true);
    return () => window.removeEventListener("scroll", handleScroll, true);
  }, [isOpen, onClose]);
}
