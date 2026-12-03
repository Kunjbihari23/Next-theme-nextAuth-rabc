import { format, parseISO } from "date-fns";
import { APP_DISPLAY_DATE_FNS } from "@/utils/date-utils";
import type { FilterConfig } from "./type";
import type { DateRangeValue } from "@/components/custom/types";

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

function valuesEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a == null || b == null) return a == null && b == null;
  if (typeof a === "object" || typeof b === "object") {
    try {
      return JSON.stringify(a) === JSON.stringify(b);
    } catch {
      return false;
    }
  }
  return String(a) === String(b);
}

/** Non-empty value - includes filters sitting on `defaultValue`. */
export function isFilterApplied(filter: FilterConfig): boolean {
  if (filter.type === "search") return false;

  if (filter.type === "date-range") {
    const range = filter.value as Partial<DateRangeValue> | undefined;
    return Boolean(range?.from || range?.to);
  }

  return !isEmptyValue(filter.value);
}

/**
 * Applied and not equal to `defaultValue` - Clear / chip-remove actually changes state.
 * Filters with no `defaultValue` are clearable whenever applied.
 */
export function isFilterClearable(filter: FilterConfig): boolean {
  if (!isFilterApplied(filter)) return false;
  if (filter.defaultValue !== undefined) {
    return !valuesEqual(filter.value, filter.defaultValue);
  }
  return true;
}

/** @deprecated Prefer `isFilterClearable` - kept for call sites that mean “can clear”. */
export function isFilterActive(filter: FilterConfig): boolean {
  return isFilterClearable(filter);
}

export function getFilterOptionLabel(filter: FilterConfig): string | null {
  if (filter.type !== "select" || isEmptyValue(filter.value)) return null;
  const value = String(filter.value);
  return (
    filter.options?.find((opt) => String(opt.value) === value)?.label ?? value
  );
}

export function getFilterDisplayValue(filter: FilterConfig): string {
  if (!isFilterApplied(filter)) return "";

  if (filter.type === "select" || filter.type === "infinite-select") {
    return getFilterOptionLabel(filter) ?? String(filter.value ?? "");
  }

  if (filter.type === "date") {
    const raw = String(filter.value ?? "").trim();
    if (!raw) return "";
    try {
      const parsed = parseISO(raw);
      if (!Number.isNaN(parsed.getTime())) {
        return format(parsed, APP_DISPLAY_DATE_FNS);
      }
    } catch {
      /* fall through */
    }
    return raw;
  }

  if (filter.type === "date-range") {
    const range = filter.value as Partial<DateRangeValue> | undefined;
    const formatPart = (part: Date | string | undefined) => {
      if (!part) return "";
      const date = typeof part === "string" ? parseISO(part) : part;
      if (Number.isNaN(date.getTime())) return "";
      return format(date, APP_DISPLAY_DATE_FNS);
    };
    const from = formatPart(range?.from);
    const to = formatPart(range?.to);
    if (from && to) return `${from} – ${to}`;
    if (from) return from;
    if (to) return to;
    return "";
  }

  return String(filter.value ?? "");
}

export function getFilterChipLabel(filter: FilterConfig): string {
  const title =
    filter.label?.trim() || filter.placeholder?.trim() || filter.key;
  const value = getFilterDisplayValue(filter);
  return value ? `${title}: ${value}` : title;
}

export function clearFilterValue(filter: FilterConfig): unknown {
  if (filter.defaultValue !== undefined) return filter.defaultValue;
  if (filter.type === "date-range") {
    return { from: undefined, to: undefined };
  }
  if (filter.type === "select" || filter.type === "infinite-select") {
    return null;
  }
  return "";
}

/** Clearable filters → `{ [key]: clearedValue }` for a single Clear-all flush. */
export function collectClearedFilterValues(
  filters: FilterConfig[],
): Record<string, unknown> {
  const cleared: Record<string, unknown> = {};
  for (const filter of filters) {
    if (!isFilterClearable(filter)) continue;
    cleared[filter.key] = clearFilterValue(filter);
  }
  return cleared;
}

export function countAppliedFilters(filters: FilterConfig[]): number {
  return filters.filter((filter) => isFilterApplied(filter)).length;
}

export function countClearableFilters(filters: FilterConfig[]): number {
  return filters.filter((filter) => isFilterClearable(filter)).length;
}

/** @deprecated Prefer `countClearableFilters` or `countAppliedFilters`. */
export function countActiveFilters(filters: FilterConfig[]): number {
  return countClearableFilters(filters);
}
