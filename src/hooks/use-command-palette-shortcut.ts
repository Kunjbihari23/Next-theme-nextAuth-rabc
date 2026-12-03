"use client";

import { useEffect, useId } from "react";

// Mounted palettes, oldest first. Only the newest answers the shortcut, so a
// page's own palette (e.g. Global Configuration) wins over the header's.
const stack: string[] = [];

/**
 * Ctrl/⌘+K toggles a command palette; `/` opens it when the user is not typing
 * in a field. Mount once per palette.
 */
export function useCommandPaletteShortcut(
  open: boolean,
  setOpen: (open: boolean) => void,
  { slash = true }: { slash?: boolean } = {},
) {
  const id = useId();

  useEffect(() => {
    stack.push(id);
    return () => {
      stack.splice(stack.indexOf(id), 1);
    };
  }, [id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== id) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
        return;
      }
      const typing =
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable ||
          e.target.closest("input, textarea, select") != null);
      if (slash && e.key === "/" && !typing && !open) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [id, open, setOpen, slash]);
}
