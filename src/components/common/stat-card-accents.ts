import type { StatCardAccent } from "@/components/common/type";

/** Soft circular badge: tinted ring + fill matching status color. */
export const STAT_CARD_ACCENT_ICON: Record<StatCardAccent, string> = {
  primary:
    "bg-primary/12 text-primary ring-1 ring-primary/20 dark:bg-primary/15 dark:ring-primary/25",
  sky: "bg-sky-500/12 text-sky-600 ring-1 ring-sky-500/20 dark:bg-sky-400/15 dark:text-sky-400 dark:ring-sky-400/25",
  emerald:
    "bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-400 dark:ring-emerald-400/25",
  violet:
    "bg-violet-500/12 text-violet-600 ring-1 ring-violet-500/20 dark:bg-violet-400/15 dark:text-violet-400 dark:ring-violet-400/25",
  amber:
    "bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/25 dark:bg-amber-400/15 dark:text-amber-400 dark:ring-amber-400/25",
  rose: "bg-rose-500/12 text-rose-600 ring-1 ring-rose-500/20 dark:bg-rose-400/15 dark:text-rose-400 dark:ring-rose-400/25",
  indigo:
    "bg-indigo-500/12 text-indigo-600 ring-1 ring-indigo-500/20 dark:bg-indigo-400/15 dark:text-indigo-400 dark:ring-indigo-400/25",
  teal: "bg-teal-500/12 text-teal-600 ring-1 ring-teal-500/20 dark:bg-teal-400/15 dark:text-teal-400 dark:ring-teal-400/25",
  fuchsia:
    "bg-fuchsia-500/12 text-fuchsia-600 ring-1 ring-fuchsia-500/20 dark:bg-fuchsia-400/15 dark:text-fuchsia-400 dark:ring-fuchsia-400/25",
  orange:
    "bg-orange-500/15 text-orange-700 ring-1 ring-orange-500/25 dark:bg-orange-400/15 dark:text-orange-400 dark:ring-orange-400/25",
};

export const STAT_CARD_ACCENT_BAR: Record<StatCardAccent, string> = {
  primary: "bg-primary",
  sky: "bg-sky-500",
  emerald: "bg-emerald-500",
  violet: "bg-violet-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  indigo: "bg-indigo-500",
  teal: "bg-teal-500",
  fuchsia: "bg-fuchsia-500",
  orange: "bg-orange-500",
};

export const STAT_CARD_ACCENT_HOVER: Record<StatCardAccent, string> = {
  primary: "hover:border-violet-500/35",
  sky: "hover:border-sky-500/35",
  emerald: "hover:border-emerald-500/35",
  violet: "hover:border-violet-500/35",
  amber: "hover:border-amber-500/35",
  rose: "hover:border-rose-500/35",
  indigo: "hover:border-indigo-500/35",
  teal: "hover:border-teal-500/35",
  fuchsia: "hover:border-fuchsia-500/35",
  orange: "hover:border-orange-500/35",
};

/**
 * Six well-separated decorative hues for KPI grids. Grids run 1–5 columns, so
 * a cycle longer than the widest row means no card shares its color with the
 * card beside it or directly above/below it. Amber leads so a highlighted
 * first card (amber) does not repeat later in the row.
 */
export const STAT_CARD_ACCENT_CYCLE: readonly StatCardAccent[] = [
  "amber",
  "sky",
  "emerald",
  "violet",
  "rose",
  "fuchsia",
];

export function statCardAccentAt(index: number): StatCardAccent {
  return STAT_CARD_ACCENT_CYCLE[index % STAT_CARD_ACCENT_CYCLE.length];
}
