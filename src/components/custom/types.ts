import type { AppRequestConfig } from "@/types";
import { type ComponentProps, ReactNode } from "react";
import type {
  Control,
  FieldError,
  FieldPath,
  FieldValues,
} from "react-hook-form";
import { ButtonProps } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  ColumnDef,
  SortingState,
  VisibilityState,
} from "@tanstack/react-table";
type Gender = "male" | "female" | "other";

export interface CustomDatePickerProps {
  value?: Date | string;
  onChange: (date: Date | undefined) => void;
  placeholder?: string;
  className?: string;
  allowClear?: boolean;
  error?: boolean;
  disabled?: boolean | React.ComponentProps<typeof Calendar>["disabled"];
  disableFuture?: boolean;
  /** Earliest year in the month/year dropdown. Defaults from context. */
  fromYear?: number;
  /** Latest year in the month/year dropdown. Defaults from context. */
  toYear?: number;
  /** Earliest navigable month. Days before this date are disabled. */
  startMonth?: Date;
  /** Latest navigable month. Days after this date are disabled. */
  endMonth?: Date;
  label?: React.ReactNode;
  /** Field path for Zod required detection when used outside CustomInput. */
  name?: string;
  /** Override Zod/schema-based required marker. */
  required?: boolean;
  errorMessage?: string;
  /** Extra day-picker modifiers (e.g. highlight a trial window). */
  modifiers?: ComponentProps<typeof Calendar>["modifiers"];
  modifiersClassNames?: ComponentProps<typeof Calendar>["modifiersClassNames"];
}

export interface CustomButtonProps extends ButtonProps {
  label?: React.ReactNode;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  loading?: boolean;
  loadingText?: string;
}
export interface DateRangeValue {
  from: Date | undefined;
  to: Date | undefined;
}

export interface RangePickerProps {
  value?: DateRangeValue;
  onChange: (range: DateRangeValue) => void;
  className?: string;
  startDatePlaceholder?: string;
  endDatePlaceholder?: string;
  allowClear?: boolean;
  error?: boolean;
  [key: string]: unknown;
}
type CountryCode = "AU" | "IN" | "US";

export interface CustomInputProps<T extends FieldValues = FieldValues> {
  /** Use `FieldPath<T>` when possible; `string` supports nested paths not in `T`. */
  name: FieldPath<T> | string;
  control: Control<T>;
  label?: React.ReactNode;
  /** Override Zod/schema-based required marker. */
  required?: boolean;
  placeholder?: string;
  type?: string;
  icon?: React.ReactNode;
  isTextArea?: boolean;
  isOtp?: boolean;
  isPhone?: boolean;
  country?: CountryCode;
  className?: string;
  inputClassName?: string;
  errorClassName?: string;
  extraItem?: React.ReactNode;
  extraItemClick?: () => void;
  /** Accessible name for the clickable extraItem (e.g. "Show password"). */
  extraItemLabel?: string;
  /** Control at the right of the label row (e.g. "Forgot password?"). */
  labelAction?: React.ReactNode;
  disabled?: boolean;
  /** Block `.` / `,` and strip non-digits (page counts, seats, etc.). */
  integerOnly?: boolean;
  /** Allow a leading `-` (manual credit adjustments, etc.). */
  allowNegative?: boolean;
  /** Number fields: digits kept before the decimal point. */
  maxIntegerDigits?: number;
  /** Number fields: digits kept after the decimal point. */
  maxDecimalPlaces?: number;
  additionalPropsInput?: React.ComponentPropsWithoutRef<"input">;
  appearance?: "default" | "embedded";
}

export interface SelectOption {
  label: string;
  value: string | number;
  icon?: string | null;
  /** Mark drawn before the label instead of an `icon` image (e.g. a medium's letter circle). */
  leading?: ReactNode;
  disabled?: boolean;
  /** Small trailing chip in the option list, e.g. a role or "Suspended". */
  tag?: string;
  /** Muted second line under the label (e.g. an email). Also searched. */
  description?: string;
}

export interface CustomSelectProps<T extends FieldValues = FieldValues> {
  name?: FieldPath<T> | string;
  control?: Control<T>;
  options?: SelectOption[];
  label?: React.ReactNode;
  /** Override Zod/schema-based required marker. */
  required?: boolean;
  placeholder?: string;
  className?: string;
  triggerClassName?: string;
  disableErrorMsg?: boolean;
  onChange?: (
    val: string | number | string[] | number[] | Array<string | number> | null,
    option?: SelectOption,
  ) => void;
  value?: string | number | string[] | number[] | null;
  icon?: React.ReactNode; // Label icon
  prefixIcon?: React.ReactNode; // Inside trigger icon
  errorClassName?: string;
  isLoading?: boolean;
  LoadingText?: string;
  searchEnabled?: boolean;
  onSearchChange?: (value: string) => void;
  disabled?: boolean;
  /** Id of a visible label outside the field; names the combobox for screen readers. */
  labelledBy?: string;
  appearance?: "default" | "embedded";
  multiple?: boolean;
  allowCreate?: boolean;
  onCreateOption?: (input: string) => Promise<unknown>;
  maxHeight?: number;
  selectHeight?: number;
  showClearButton?: boolean;
  /** When true with `multiple`, pins a select-all row as the first option. */
  showSelectAll?: boolean;
  selectAllLabel?: string;
  error?: boolean | string | FieldError;
  /** When set, dropdown min-width includes this container (e.g. filter chip label + trigger). */
  popoverAnchorRef?: React.RefObject<HTMLElement | null>;
}

export interface CustomToolTipProps {
  /** The element that triggers the tooltip */
  children: ReactNode;
  /** The content to display inside the tooltip */
  content: ReactNode;
  /** The side where the tooltip should appear */
  side?: "top" | "right" | "bottom" | "left";
  /** How to align the tooltip relative to the trigger */
  align?: "start" | "center" | "end";
  /** Optional className for the tooltip content */
  className?: string;
  /** The delay in milliseconds before the tooltip appears */
  delayDuration?: number;
  /** Whether the tooltip should be open by default */
  defaultOpen?: boolean;
  /** Visual variant of the tooltip */
  variant?: "default" | "primary" | "success" | "error" | "info";
}

export interface InfiniteSelectProps {
  url: string;
  label?: string;
  value: string | number | string[] | number[] | null;
  onChange: (
    val: string | number | string[] | number[] | null,
    option?: Record<string, unknown>,
  ) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  maxHeight?: number;
  selectHeight?: number;
  searchEnabled?: boolean;
  showClearButton?: boolean;
  prefixIcon?: React.ReactNode;
  labelKey?: string | string[];
  valueKey?: string;
  iconKey?: string;
  additionalParams?: Record<string, unknown>;
  searchKey?: string;
  staleTime?: number;
  gcTime?: number;
  filterOption?: (option: unknown) => boolean;
  error?: boolean;
  /** Extra axios options for the option request. */
  requestConfig?: Omit<AppRequestConfig, "url" | "method" | "params" | "data">;
  /** Shown under the trigger (form / server validation). Also turns on `error`. */
  errorMessage?: string;
  /** Required asterisk on the label. */
  required?: boolean;
  /**
   * Label for the current value when its option isn't loaded - options are
   * fetched only while open, so pass this whenever a value can be preset.
   */
  selectedLabel?: string;
  /** Small trailing chip per option, e.g. a role or "Suspended". */
  getOptionTag?: (option: Record<string, unknown>) => string | undefined;
}
export interface GlobalAccordionItem {
  value: string;
  /** Optional DOM id for scroll-into-view (e.g. on validation errors). */
  id?: string;
  trigger: ReactNode;
  action?: ReactNode;
  content: ReactNode;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  actionClassName?: string;
  contentClassName?: string;
}

export interface GlobalAccordionProps {
  /** Array of accordion items */
  items?: GlobalAccordionItem[];
  /** Type of accordion: "single" allows one open item, "multiple" allows many */
  type?: "single" | "multiple";
  /** Default open value(s) - used when uncontrolled */
  defaultValue?: string | string[];
  /**
   * Controlled open value(s).
   * Pass this to externally drive which items are open (e.g. for Collapse All).
   */
  value?: string | string[];
  /** Called when the open state changes (controlled mode) */
  onValueChange?: (value: string | string[]) => void;
  /** Root container className */
  className?: string;
  /** stack = full-width list; grid = two columns from md breakpoint */
  layout?: "stack" | "grid";
  /** Whether the accordion item can be closed if it's the only one open (for "single" type) */
  collapsible?: boolean;
  /** Class name for all items */
  itemClassName?: string;
  /** Class name for all triggers */
  triggerClassName?: string;
  /** Class name for all header actions */
  actionClassName?: string;
  /** Class name for all contents */
  contentClassName?: string;
}

export interface GlobalCardProps {
  title?: React.ReactNode;
  titleClassName?: string;
  subtitle?: React.ReactNode;
  subtitleClassName?: string;
  icon?: React.ReactNode;
  iconClassName?: string;
  children: React.ReactNode;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  extraHeader?: React.ReactNode;
  showHeaderBorder?: boolean;
  /** Chart cards only - expand content into a wide dialog. */
  expandable?: boolean;
}
export interface GlobalModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  /**
   * Optional badge left of the title and description (e.g. a round icon or
   * the record's avatar). Decorative: give it `aria-hidden`.
   */
  icon?: ReactNode;
  children: ReactNode;
  maxWidth?:
    "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl";
  cardContentClassName?: string;
  loading?: boolean;
  /** Merged into the header title; use to tune size for long titles. */
  titleClassName?: string;
  /** When true with `loading`, overlay / Escape / close do not dismiss the dialog. */
  blockCloseWhileLoading?: boolean;
  /** Hard-block dismiss (Escape / overlay / X) - e.g. parent under a stacked child modal. */
  blockClose?: boolean;
  /** False keeps the modal open on overlay / outside clicks; Escape and X still close it. */
  closeOnOutsideClick?: boolean;
  /**
   * Raise overlay + content above another open dialog (`z-50` → `z-[60]`).
   * Use when stacking a second GlobalModal on top of the first.
   */
  elevated?: boolean;
  /** Tighter header/body/footer padding for small content modals (QR, confirm). */
  compact?: boolean;
  /** Pinned below scroll body (Cancel / Next / Start stay visible). */
  footer?: ReactNode;
}

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- must match the library's generics
  interface ColumnMeta<TData, TValue> {
    className?: string;
    filterable?: boolean;
    sort?: boolean;
    /** Name in the Customize Columns menu when `header` is not a plain string. */
    label?: string;
    /** False keeps the column out of the Customize Columns menu (always shown). */
    hideable?: boolean;
  }
}

export type TableSelectionScope = "selected" | "all";

export type TableBulkActionContext<TData> = {
  /** Empty when scope is `all` - do not invent an ID list. */
  selectedRows: TData[];
  selectedIds: string[];
  selectionScope: TableSelectionScope;
  selectedCount: number;
  clearSelection: () => void;
};

export interface GlobalTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData>[];
  totalCount: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  isPaginationEnabled?: boolean;
  loading?: boolean;
  /** Background refetch - keeps rows visible with a soft overlay instead of replacing the table body. */
  isRefreshing?: boolean;
  actionsFixed?: boolean;
  /**
   * When true, prepends a select-all / row checkbox column.
   * Pass a function to disable specific rows (e.g. the signed-in user).
   */
  enableRowSelection?: boolean | ((row: TData) => boolean);
  getRowId?: (row: TData, index: number) => string;
  /** Header checkbox selects the whole current list (totalCount). Off → current page ids only. */
  allowSelectAllMatching?: boolean;
  /** Bar copy when select-all is on: role-wide vs filtered list. */
  selectAllMatchingKind?: "role" | "filters";
  getCannotSelectLabel?: (row: TData) => string | undefined;
  /** Clear internal selection when this key changes (filters, branch, tab). */
  selectionResetKey?: string;
  rowSelection?: Record<string, boolean>;
  onRowSelectionChange?: (rowSelection: Record<string, boolean>) => void;
  bulkActions?: (ctx: TableBulkActionContext<TData>) => ReactNode;
  showBorder?: boolean;
  /** Flat, denser look for tables that sit edge to edge inside a card. */
  compact?: boolean;
  maxHeight?: string;
  getRowClassName?: (row: TData) => string;
  onRowClick?: (row: TData) => void;
  sorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  manualSorting?: boolean;
  /** Hidden columns from `useTableColumnVisibility` (Customize Columns). */
  columnVisibility?: VisibilityState;
}
export interface ThemeToggleProps {
  className?: string;
  variant?:
    "ghost" | "outline" | "secondary" | "default" | "link" | "destructive";
  size?: "default" | "sm" | "lg" | "icon";
}
export interface UserProfile {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  gender: Gender;
  profile_image: string;
  role?: string;
}

/** Minimal user shape for profile cards . */
export type UserProfileCardUser = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  gender?: Gender | string | null;
  profile_image?: string | null;
  role?: string;
};

export interface CustomFileInputProps {
  id?: string;
  name?: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  required?: boolean;
  multiple?: boolean;
  accept?: string;
  disabled?: boolean;
  value?: File[];
  onChange: (files: File[]) => void;
  error?: string;
  className?: string;
  maxFiles?: number;
  /** Reject files larger than this many bytes. */
  maxBytes?: number;
}

export interface CustomTimePickerProps {
  value: string;
  onChange: (value: string) => void;
  label?: React.ReactNode;
  /** Field path for Zod required detection when used outside CustomInput. */
  name?: string;
  /** Override Zod/schema-based required marker. */
  required?: boolean;
  errorMessage?: string;
  error?: boolean;
  disabled?: boolean;
  className?: string;
  /** When true, the rendered HH:mm option cannot be selected. */
  isTimeDisabled?: (time: string) => boolean;
}
