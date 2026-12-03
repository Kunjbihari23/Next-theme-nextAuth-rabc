"use client";

import { cn } from "@/lib/utils";

/**
 * Circle colours that follow light / dark mode, the way the theme's status
 * badges and the report icon tiles do: a light tint with a dark letter in light
 * mode, a soft see-through tint with a light letter in dark mode. Each pair
 * passes 4.5:1 for the letter in both modes. 12 hues so neighbours differ.
 */
const CIRCLE_COLOURS = [
  "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300",
  "bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-300",
  "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
  "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300",
  "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300",
  "bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300",
  "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
  "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
  "bg-cyan-100 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300",
];

/** Same medium, same colour, on every page and every load. */
const colourFor = (seed: string) => {
  let hash = 0;
  for (const ch of seed) hash = (hash * 31 + ch.codePointAt(0)!) >>> 0;
  return CIRCLE_COLOURS[hash % CIRCLE_COLOURS.length];
};

/**
 * First character as the reader sees it. In Indian scripts a letter can be
 * several code points ("ગુ" is ગ + ુ), so slicing one code point would leave a
 * broken glyph; a grapheme segmenter keeps the vowel sign with its letter.
 */
const firstLetter = (text: string) => {
  const value = text.trim();
  if (!value) return "";
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segment = new Intl.Segmenter(undefined, { granularity: "grapheme" })
      .segment(value)
      [Symbol.iterator]()
      .next().value;
    if (segment) return segment.segment.toUpperCase();
  }
  return Array.from(value)[0].toUpperCase();
};

/** The other script's name, or "" when it repeats the English name. */
export const nativeOnly = (name: string, nativeName?: string) =>
  nativeName && nativeName.trim() !== name.trim() ? nativeName.trim() : "";

const SIZES = {
  xs: "h-5 w-5 text-[10px]",
  sm: "h-7 w-7 text-xs",
  md: "h-9 w-9 text-sm",
  lg: "h-10 w-10 text-base shadow-sm",
};

/**
 * Round letter badge for a medium: its first letter in its own script, in a
 * colour picked from its language code. The same on every screen (Master data,
 * Year management, year upgrade, medium dropdowns).
 * Decorative: the name is always shown beside it.
 */
export function MediumAvatar({
  name,
  nativeName,
  languageCode,
  size = "md",
}: {
  name: string;
  nativeName?: string;
  languageCode?: string | null;
  size?: "xs" | "sm" | "md" | "lg";
}) {
  const native = nativeOnly(name, nativeName);
  return (
    <span
      aria-hidden
      lang={native ? (languageCode ?? undefined) : undefined}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold leading-none",
        SIZES[size],
        colourFor(languageCode || name.trim().toLowerCase()),
      )}
    >
      {firstLetter(native || name) || "-"}
    </span>
  );
}

