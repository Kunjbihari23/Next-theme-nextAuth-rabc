"use client";

import { CustomDatePicker } from "@/components/custom/CustomDatePicker";
import { CustomSelectControlled } from "@/components/custom/CustomSelectControlled";
import InfiniteSelect from "@/components/custom/InfiniteSelect";
import {
  TABLE_SEARCH_DEBOUNCE_MS,
  TableSearchInput,
} from "@/components/common/TableSearchInput";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { parseISO } from "date-fns";
import { ListFilter, SlidersHorizontal, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";
import { GlobalCard } from "./GlobalCard";
import { DateRangeValue } from "@/components/custom/types";
import RangePicker from "@/components/custom/CustomDateRange";
import { formatToApiDate } from "@/utils/date-utils";
import { FilterConfig, GlobalFilterProps } from "./type";
import {
  clearFilterValue,
  collectClearedFilterValues,
  countAppliedFilters,
  countClearableFilters,
  getFilterChipLabel,
  isFilterApplied,
  isFilterClearable,
} from "./global-filter.utils";

type FilterControlMode = "chip" | "panel";

function SelectFilterControl({
  filter,
  tCommon,
  mode,
}: {
  filter: FilterConfig;
  tCommon: ReturnType<typeof useTranslations<"Common">>;
  mode: FilterControlMode;
}) {
  const isPanel = mode === "panel";
  const isSearchenabled = Boolean(filter.searchEnabled);
  const chipLabel = filter.label?.trim() || undefined;
  const selectPlaceholder = filter.placeholder ?? tCommon("select");
  const chipRef = useRef<HTMLDivElement>(null);

  const selectTriggerClassName = isPanel
    ? "h-11 min-h-11 rounded-xl border-border/80 bg-input/95"
    : cn(
        "h-10 min-h-10 min-w-0 !shrink max-w-full rounded-none !border-0 !bg-transparent pr-8 text-[0.8125rem] font-medium shadow-none ring-0",
        "focus-visible:border-0 focus-visible:ring-0 focus-visible:ring-offset-0",
        chipLabel ? "pl-1" : "pl-9",
      );

  const selectControl = (
    <CustomSelectControlled
      options={filter.options ?? []}
      value={
        (filter.value ?? null) as string | number | string[] | number[] | null
      }
      className={cn("min-w-0 w-full", isPanel ? "space-y-2" : "space-y-0")}
      popoverAnchorRef={isPanel ? undefined : chipRef}
      label={
        isPanel && (filter.label || filter.placeholder) ? (
          <span className="text-sm font-medium text-foreground">
            {filter.label || filter.placeholder}
          </span>
        ) : undefined
      }
      triggerClassName={selectTriggerClassName}
      isLoading={filter?.loading || false}
      selectHeight={isPanel ? 44 : 40}
      LoadingText={filter?.loadingText || tCommon("loading")}
      placeholder={selectPlaceholder}
      onChange={
        filter.onChange ? (val, opt) => filter.onChange?.(val, opt) : () => {}
      }
      searchEnabled={isSearchenabled}
      disabled={filter.disabled}
      // At defaultValue, clear is a no-op - hide select X (chip Clear stays, disabled)
      showClearButton={isFilterClearable(filter)}
    />
  );

  if (isPanel) {
    return (
      <div key={filter.key} className={cn("min-w-0", filter.className)}>
        {selectControl}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "w-full min-w-0 shrink-0 sm:w-auto sm:min-w-[10rem] sm:max-w-[min(100%,16rem)]",
        filter.className,
      )}
    >
      <div
        ref={chipRef}
        className={cn(
          "overflow-hidden rounded-xl border bg-card transition-colors hover:border-primary/40",
          "focus-within:border-primary/45 focus-within:ring-2 focus-within:ring-primary/15",
          isFilterApplied(filter)
            ? "border-primary/40 bg-brand-light/50"
            : "border-border/70",
          chipLabel
            ? "grid grid-cols-[auto_minmax(0,1fr)] items-stretch"
            : "relative",
        )}
      >
        {chipLabel ? (
          <span
            className={cn(
              "relative z-10 inline-flex shrink-0 items-center gap-1.5 pl-3",
              "text-[0.8125rem] text-muted-foreground",
            )}
          >
            <ListFilter className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="whitespace-nowrap">{chipLabel}:</span>
          </span>
        ) : (
          <div
            className={cn(
              "pointer-events-none absolute top-1/2 left-3 z-10 flex -translate-y-1/2 items-center text-muted-foreground",
            )}
            aria-hidden
          >
            <ListFilter className="size-4" />
          </div>
        )}
        <div className={cn(chipLabel ? "min-w-0 overflow-hidden" : "min-w-0")}>
          {selectControl}
        </div>
      </div>
    </div>
  );
}

function renderFilterControl(
  filter: FilterConfig,
  tCommon: ReturnType<typeof useTranslations<"Common">>,
  mode: FilterControlMode,
) {
  if (filter.type === "select") {
    return (
      <SelectFilterControl
        key={filter.key}
        filter={filter}
        tCommon={tCommon}
        mode={mode}
      />
    );
  }

  if (filter.type === "infinite-select") {
    return (
      <div key={filter.key} className={cn("w-full min-w-0", filter.className)}>
        {mode === "panel" && (filter.label || filter.placeholder) ? (
          <p className="mb-2 text-sm font-medium text-foreground">
            {filter.label || filter.placeholder}
          </p>
        ) : null}
        <InfiniteSelect
          url={filter.url || ""}
          value={
            (filter.value ?? null) as
              string | number | string[] | number[] | null
          }
          onChange={
            filter.onChange
              ? (val, opt) => filter.onChange?.(val, opt)
              : () => {}
          }
          placeholder={filter.placeholder}
          className={cn(
            mode === "panel"
              ? "rounded-xl border-border/80 bg-input/95"
              : "rounded-xl border-border/70 bg-card",
          )}
          selectHeight={44}
          labelKey={filter.labelKey}
          valueKey={filter.valueKey}
          additionalParams={filter.additionalParams}
          searchKey={filter.searchKey}
          searchEnabled={filter.searchEnabled}
          staleTime={filter.staleTime || 1000 * 60 * 5}
          gcTime={filter.gcTime || 1000 * 60 * 10}
          filterOption={filter?.filterOption}
          requestConfig={filter.requestConfig}
          showClearButton={isFilterClearable(filter)}
        />
      </div>
    );
  }

  if (filter.type === "date") {
    const dateLabel = filter.label?.trim() || filter.placeholder?.trim();
    const raw = String(filter.value ?? "").trim();
    const parsedDate =
      raw && !Number.isNaN(parseISO(raw).getTime()) ? parseISO(raw) : undefined;

    return (
      <div key={filter.key} className={cn("w-full min-w-0", filter.className)}>
        <CustomDatePicker
          label={
            dateLabel ? (
              <span
                className={cn(
                  mode === "panel"
                    ? "text-sm font-medium text-foreground"
                    : "text-xs font-medium text-muted-foreground",
                )}
              >
                {dateLabel}
              </span>
            ) : undefined
          }
          value={parsedDate}
          disableFuture={filter.disableFuture ?? false}
          allowClear={isFilterClearable(filter)}
          disabled={filter.disabled}
          onChange={(date) => {
            filter.onChange?.(date ? formatToApiDate(date) : "");
          }}
          className="space-y-2"
        />
      </div>
    );
  }

  if (filter.type === "date-range") {
    const rangeVal = filter.value as Partial<DateRangeValue> | undefined;
    const value: DateRangeValue = {
      from: rangeVal?.from
        ? typeof rangeVal.from === "string"
          ? parseISO(rangeVal.from)
          : rangeVal.from
        : undefined,
      to: rangeVal?.to
        ? typeof rangeVal.to === "string"
          ? parseISO(rangeVal.to)
          : rangeVal.to
        : undefined,
    };
    return (
      <div
        key={filter.key}
        className={cn(
          "w-full min-w-0",
          mode === "chip" && "sm:col-span-2 lg:col-span-2",
          filter.className,
        )}
      >
        {mode === "panel" && (filter.label || filter.placeholder) ? (
          <p className="mb-2 text-sm font-medium text-foreground">
            {filter.label || filter.placeholder}
          </p>
        ) : null}
        <RangePicker
          value={value}
          onChange={filter.onChange || (() => {})}
          disabled={{ after: new Date() }}
          allowClear={isFilterClearable(filter)}
          className={cn(
            mode === "panel"
              ? "h-11 rounded-xl border-border/80 bg-input/95"
              : "h-10 rounded-xl border-border/70 bg-card",
          )}
        />
      </div>
    );
  }

  return null;
}

function ActiveFilterChip({
  filter,
  tCommon,
  onRemove,
  clearable,
}: {
  filter: FilterConfig;
  tCommon: ReturnType<typeof useTranslations<"Common">>;
  onRemove: () => void;
  clearable: boolean;
}) {
  return (
    <Badge
      variant="outline"
      className="h-8 max-w-full gap-1 rounded-lg border-primary/25 bg-primary/[0.06] px-2.5 py-1 font-normal text-foreground hover:bg-primary/10"
    >
      <span className="truncate text-xs">{getFilterChipLabel(filter)}</span>
      <button
        type="button"
        onClick={onRemove}
        disabled={!clearable}
        className="inline-flex shrink-0 rounded-md p-0.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
        aria-label={tCommon("removeFilter")}
        aria-disabled={!clearable}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </Badge>
  );
}

function FiltersPopover({
  filters,
  tCommon,
  appliedCount,
  clearableCount,
  onClearAll,
  size = "default",
}: {
  filters: FilterConfig[];
  tCommon: ReturnType<typeof useTranslations<"Common">>;
  appliedCount: number;
  clearableCount: number;
  onClearAll: () => void;
  size?: "default" | "sm";
}) {
  const [open, setOpen] = useState(false);

  const handleClickClearAll = () => {
    if (clearableCount === 0) return;
    onClearAll();
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className={
            size === "sm"
              ? "h-9 shrink-0 rounded-xl border-border/70 bg-card px-3 text-xs text-muted-foreground shadow-none hover:text-foreground [&_svg]:size-3.5"
              : "h-10 shrink-0 rounded-xl border-border/70 bg-card px-3.5 text-[0.8125rem] text-muted-foreground shadow-none hover:text-foreground"
          }
          aria-label={tCommon("filters")}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>{tCommon("filters")}</span>
          {appliedCount > 0 ? (
            <Badge className="ml-0.5 h-5 min-w-5 rounded-full px-1.5 text-[10px] font-bold">
              {appliedCount}
            </Badge>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        collisionPadding={16}
        className="flex w-[min(calc(100vw-2rem),28rem)] max-h-[min(var(--radix-popover-content-available-height),calc(100dvh-2rem))] flex-col overflow-hidden rounded-2xl border-border/80  bg-background p-0 shadow-xl"
      >
        <div className="shrink-0 border-b border-border/60 px-4 py-3.5">
          <p className="text-sm font-semibold text-foreground">
            {tCommon("filters")}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {appliedCount > 0 &&
              tCommon("filtersActive", { count: appliedCount })}
          </p>
        </div>

        <div className="global-modal-scroll min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4">
          {filters.map((filter) =>
            renderFilterControl(filter, tCommon, "panel"),
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-border/60 bg-muted/20 px-3 py-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-muted-foreground"
            disabled={clearableCount === 0}
            onClick={handleClickClearAll}
          >
            {tCommon(filters.length === 1 ? "clearFilters" : "clearAllFilters")}
          </Button>
          <Button type="button" size="sm" onClick={() => setOpen(false)}>
            {tCommon("filtersDone")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function GlobalFilter({
  filters = [],
  className = "",
  extraActions,
  contentClassName,
  variant = "default",
  layout = "popover",
  surface = "flat",
  onClearAll,
  leading,
  trailing,
  size = "default",
}: GlobalFilterProps) {
  const tCommon = useTranslations("Common");
  const searchFilter = filters.find((f) => f.type === "search");
  const secondaryFilters = useMemo(
    () => filters.filter((f) => f.type !== "search"),
    [filters],
  );

  const [internalSearch, setInternalSearch] = useState<string>(() =>
    typeof searchFilter?.value === "string"
      ? searchFilter.value
      : String(searchFilter?.value ?? ""),
  );

  // Follow outside changes (URL back/forward, Clear all) during render.
  const [syncedSearch, setSyncedSearch] = useState(searchFilter?.value);
  if (searchFilter?.value !== syncedSearch) {
    setSyncedSearch(searchFilter?.value);
    if (searchFilter?.value !== undefined) {
      setInternalSearch(
        typeof searchFilter.value === "string"
          ? searchFilter.value
          : String(searchFilter.value ?? ""),
      );
    }
  }

  const appliedCount = useMemo(
    () => countAppliedFilters(secondaryFilters),
    [secondaryFilters],
  );

  const clearableCount = useMemo(
    () => countClearableFilters(secondaryFilters),
    [secondaryFilters],
  );

  const appliedFilters = useMemo(
    () => secondaryFilters.filter((filter) => isFilterApplied(filter)),
    [secondaryFilters],
  );

  const usePopoverLayout =
    layout === "popover" || (layout === "auto" && secondaryFilters.length > 2);

  const useInlineChips = !usePopoverLayout && secondaryFilters.length > 0;

  const handleClearAll = () => {
    if (clearableCount === 0) return;
    const cleared = collectClearedFilterValues(secondaryFilters);
    if (Object.keys(cleared).length === 0) return;

    // One batched callback - required when filters sync to the URL via
    // router.replace(searchParams); N separate onChanges race on stale params.
    if (onClearAll) {
      onClearAll(cleared);
      return;
    }

    for (const filter of secondaryFilters) {
      if (!(filter.key in cleared)) continue;
      filter.onChange?.(cleared[filter.key]);
    }
  };

  const toolbar = (
    <div className={cn("flex min-w-0 flex-col gap-3", contentClassName)}>
      {/* Wraps: when the actions leave the filters less than their basis,
          the actions drop to their own line instead of crushing the search. */}
      <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
        <div
          data-tour="table-filters"
          className={cn(
            "flex min-w-0 flex-1 items-center lg:basis-[26rem]",
            // sm: search shrinks first so Filters / Columns stay beside it.
            size === "sm" ? "flex-nowrap gap-2" : "flex-wrap gap-2",
          )}
        >
          {leading ? (
            <div className="min-w-0 flex-1 sm:flex-initial">{leading}</div>
          ) : null}
          {searchFilter ? (
            <div
              className={cn(
                size === "sm"
                  ? "min-w-[9rem] flex-1 basis-0 sm:max-w-xl"
                  : "min-w-0 flex-1 basis-[min(100%,280px)] sm:max-w-sm",
                searchFilter.className,
              )}
            >
              <TableSearchInput
                value={internalSearch}
                placeholder={
                  searchFilter.placeholder ?? tCommon("searchPlaceholder")
                }
                disabled={searchFilter.disabled}
                size={size}
                onChange={setInternalSearch}
                debounceMs={TABLE_SEARCH_DEBOUNCE_MS}
                onDebouncedChange={(next) => {
                  if (searchFilter.onChange && next !== searchFilter.value) {
                    searchFilter.onChange(next);
                  }
                }}
              />
            </div>
          ) : null}

          {usePopoverLayout && secondaryFilters.length > 0 ? (
            <FiltersPopover
              filters={secondaryFilters}
              tCommon={tCommon}
              appliedCount={appliedCount}
              clearableCount={clearableCount}
              onClearAll={handleClearAll}
              size={size}
            />
          ) : null}

          {useInlineChips
            ? secondaryFilters.map((filter) =>
                renderFilterControl(filter, tCommon, "chip"),
              )
            : null}

          {trailing}
        </div>

        {extraActions ? (
          <div className="flex w-full min-w-0 max-w-full shrink-0 items-stretch sm:w-auto sm:items-center sm:justify-end lg:ml-auto">
            {extraActions}
          </div>
        ) : null}
      </div>

      {usePopoverLayout && appliedFilters.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {appliedFilters.map((filter) => (
            <ActiveFilterChip
              key={filter.key}
              filter={filter}
              tCommon={tCommon}
              clearable={isFilterClearable(filter)}
              onRemove={() => filter.onChange?.(clearFilterValue(filter))}
            />
          ))}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-xs text-muted-foreground border-dashed! border! border-primary/70"
            disabled={clearableCount === 0}
            onClick={handleClearAll}
          >
            {tCommon(
              appliedFilters.length === 1 ? "clearFilters" : "clearAllFilters",
            )}
          </Button>
        </div>
      ) : null}
    </div>
  );

  const isEmbedded = variant === "embedded";

  if (isEmbedded || surface === "flat") {
    return <div className={cn("min-w-0", className)}>{toolbar}</div>;
  }

  return (
    <GlobalCard
      className={cn("mt-4 overflow-visible sm:mt-5", className)}
      contentClassName={cn(
        "overflow-visible p-4 sm:p-5",
        "border-border/60 bg-card/80 shadow-sm",
        contentClassName,
      )}
    >
      {toolbar}
    </GlobalCard>
  );
}
