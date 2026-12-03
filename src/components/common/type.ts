import type { LucideIcon } from "lucide-react";
import { ReactNode } from "react";
import type { AppRequestConfig } from "@/types";

export interface GeneralDetailChipProps {
  label: string;
  value: ReactNode;
  className?: string;
  valueClassName?: string;
  valueTitle?: string;
  variant?: "default" | "compact";
}

interface AppBreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
  /** Small mark before the label (e.g. a medium's letter circle). */
  icon?: React.ReactNode;
}

export interface AppBreadcrumbProps {
  items: AppBreadcrumbItem[];
}
export interface ActiveStatusBadgeProps {
  isActive: boolean;
  activeLabel: string;
  inactiveLabel: string;
  className?: string;
}

export interface TruncatedWithTooltipProps {
  children: ReactNode;
  /** Tooltip text; defaults to string children when omitted. */
  content?: string | null;
  className?: string;
  /** Extra classes on tooltip panel (long question stems). */
  tooltipClassName?: string;
  as?: React.ElementType;
  /** Tooltip side; defaults to top. */
  side?: "top" | "right" | "bottom" | "left";
}

export interface DetailSectionProps {
  title?: ReactNode;
  subtitle?: string;
  icon?: ReactNode;
  /** Right-aligned controls on the header row (e.g. Add Subject). */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  headerClassName?: string;
}
export type Translator = (
  key: string,
  values?: Record<string, string | number>,
) => string;

export type FilterType =
  "search" | "select" | "date" | "date-range" | "infinite-select";

export interface Option {
  label: string;
  value: string;
}

export interface FilterConfig {
  type: FilterType;
  key: string;
  label?: string;
  placeholder?: string;
  /** Discriminated by `type` (search, select, date-range, infinite-select). */
  value?: unknown;
  /**
   * When set, Clear / chip-remove are disabled while `value` matches this
   * (e.g. Group by Day, Result basis Marked, Window 30 days). Chip still shows
   * so the user sees the locked default. Clear resets *to* this value.
   */
  defaultValue?: unknown;
  searchEnabled?: boolean;
  options?: Option[];
  loading?: boolean;
  loadingText?: string;
  onChange?: (value: unknown, option?: unknown) => void;
  className?: string;
  // For infinite-select
  url?: string;
  labelKey?: string | string[];
  valueKey?: string;
  additionalParams?: Record<string, unknown>;
  searchKey?: string;
  staleTime?: number;
  gcTime?: number;
  filterOption?: (option: unknown) => boolean;
  /** Infinite-select only: extra axios options for the option request. */
  requestConfig?: Omit<AppRequestConfig, "url" | "method" | "params" | "data">;
  disabled?: boolean;
  disableFuture?: boolean;
}

export interface GlobalFilterProps {
  filters?: FilterConfig[];
  className?: string;
  extraActions?: React.ReactNode;
  contentClassName?: string;
  /** @deprecated Use `surface="flat"` - toolbar without card wrapper */
  variant?: "default" | "embedded";
  /** `sm` = 36px pill controls, for compact toolbars inside a card. */
  size?: "default" | "sm";
  /** `auto` opens a popover when there are more than 2 secondary filters */
  layout?: "auto" | "inline" | "popover";
  /** `flat` = compact toolbar; `card` = wrapped in GlobalCard */
  surface?: "flat" | "card";
  /**
   * Prefer this for Clear all when filters sync to the URL. One call with
   * `{ [filter.key]: clearedValue }` avoids N stale `router.replace` races.
   * Falls back to per-filter `onChange` when omitted (fine for React state).
   */
  onClearAll?: (clearedByKey: Record<string, unknown>) => void;
  /** Control placed before the Filters button, on the same row (e.g. a child picker). */
  leading?: React.ReactNode;
  /** View controls placed after the Filters button (e.g. Customize Columns). */
  trailing?: React.ReactNode;
}

export interface ModulePageHeaderProps {
  title: string;
  subtitle?: string;
  /** Optional page icon (the module's sidebar icon), shown in a theme tile. */
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export type StatCardAccent =
  | "primary"
  | "sky"
  | "emerald"
  | "violet"
  | "amber"
  | "rose"
  | "indigo"
  | "teal"
  | "fuchsia"
  | "orange";

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  /** @deprecated Prefer `accent` - kept for callers that tint the icon only. */
  iconColor?: string;
  hint?: string;
  accent?: StatCardAccent;
  /** Percent change shown next to the value (DeltaBadge). */
  delta?: number;
  /** Down is good (costs, errors). */
  deltaInverse?: boolean;
  /** Round ↗ link to the detail page. */
  href?: string;
  /** Bottom row: caption on the left is `hint`; this sits on the right (pill, avatars…). */
  footer?: ReactNode;
  className?: string;
}

/** One row in `GlobalCommandPalette`. */
export interface CommandPaletteItem {
  /** Unique across all groups (cmdk selection key). */
  id: string;
  label: string;
  /** Second line, e.g. a breadcrumb. */
  description?: string;
  /** Right-aligned text, e.g. the current value. */
  meta?: string;
  icon?: ReactNode;
  onSelect: () => void;
}

export interface CommandPaletteGroup {
  heading: string;
  items: CommandPaletteItem[];
}

export interface GlobalCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Groups to show for the current query; the caller does the matching. */
  getGroups: (query: string) => CommandPaletteGroup[];
  /** Fires on every keystroke, e.g. to start a server search. */
  onQueryChange?: (query: string) => void;
  title: string;
  description?: string;
  placeholder?: string;
  /** Shown when no group has items. Defaults to "No results for '<query>'". */
  emptyText?: string;
  loading?: boolean;
}

export interface CommandPaletteTriggerProps {
  onClick: () => void;
  placeholder?: string;
  /** Keyboard hint on the right, e.g. "⌘K". Hidden on phones. */
  shortcut?: string;
  className?: string;
}
