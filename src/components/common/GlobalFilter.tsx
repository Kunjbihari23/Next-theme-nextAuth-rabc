/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import RangePicker, {
  DateRangeValue,
} from "@/components/custom/CustomDateRange";
import CustomDropDown from "@/components/custom/CustomSelectDropDown";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { parseISO } from "date-fns";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import GlobalButton from "@/components/common/GlobalButton";
import { GlobalCard } from "./GlobalCard";
import useDebounce from "@/hooks/use-debounce";

export type FilterType = "search" | "select" | "date" | "date-range";

export interface Option {
  label: string;
  value: string;
}

export interface FilterConfig {
  type: FilterType;
  key: string;
  label?: string;
  placeholder?: string;
  value?: any;
  searchEnabled?: boolean;
  showClearButton?: boolean;
  options?: Option[];
  loading?: boolean;
  loadingText?: string;
  onChange?: (value: any) => void;
  className?: string;
  colClassName?: string;
  disabled?: any;
}

interface GlobalFilterProps {
  filters?: FilterConfig[];
  className?: string;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  onClearFilters?: () => void;
  clearLabel?: string;
  extraActions?: React.ReactNode;
  contentClassName?: string;
  layout?: "flex" | "grid";
}

const FilterField = ({
  label,
  children,
  className,
}: {
  label?: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={cn("flex w-full flex-col gap-1.5", className)}>
    {label ? (
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
    ) : null}
    {children}
  </div>
);

export function GlobalFilter({
  filters = [],
  className = "",
  title,
  subtitle,
  onClearFilters,
  clearLabel = "Clear filters",
  extraActions,
  contentClassName,
  layout = "flex",
}: GlobalFilterProps) {
  const searchFilter = filters.find((f) => f.type === "search");

  // Initialize internal search from parent value
  const [internalSearch, setInternalSearch] = useState(
    searchFilter?.value ?? "",
  );
  const debouncedSearch = useDebounce(internalSearch, 300);

  // Sync debounced internal search to parent ONLY when it changes
  useEffect(() => {
    if (searchFilter?.onChange && debouncedSearch !== searchFilter.value) {
      searchFilter.onChange(debouncedSearch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Sync internal state if parent value is changed externally (e.g. reset)
  useEffect(() => {
    if (
      searchFilter?.value !== undefined &&
      searchFilter.value !== internalSearch
    ) {
      setInternalSearch(searchFilter.value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchFilter?.value]);

  const useGridLayout =
    layout === "grid" || filters.some((filter) => filter.colClassName);

  return (
    <GlobalCard
      className={cn("mt-6", className)}
      contentClassName={cn("p-4 sm:p-5", contentClassName)}
      title={title}
      subtitle={subtitle}
      extraHeader={
        onClearFilters || extraActions ? (
          <div className="flex flex-wrap items-center justify-end gap-2">
            {onClearFilters ? (
              <GlobalButton
                type="button"
                variant="outline"
                size="sm"
                onClick={onClearFilters}
                className="h-9"
              >
                {clearLabel}
              </GlobalButton>
            ) : null}
            {extraActions}
          </div>
        ) : undefined
      }
    >
      <div
        className={cn(
          useGridLayout
            ? "grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-12"
            : "flex flex-1 flex-wrap items-end gap-4",
        )}
      >
        {filters.map((filter) => {
          if (filter.type === "search") {
            return (
              <FilterField
                key={filter.key}
                label={filter.label}
                className={cn(
                  useGridLayout
                    ? (filter.colClassName ?? "lg:col-span-4")
                    : "md:max-w-sm",
                  filter.className,
                )}
              >
                <div className="relative w-full">
                  <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  <Input
                    type="search"
                    placeholder={filter.placeholder ?? "Search..."}
                    value={internalSearch}
                    onChange={(e) => setInternalSearch(e.target.value)}
                    className="h-12 rounded-xl border-border bg-background pl-10 transition-colors duration-200 focus-visible:ring-1 focus-visible:ring-primary"
                  />
                </div>
              </FilterField>
            );
          }

          if (filter.type === "select") {
            let isSearchenabled = false;
            if (filter.searchEnabled) {
              isSearchenabled = true;
            }
            return (
              <FilterField
                key={filter.key}
                label={filter.label ?? filter.placeholder}
                className={cn(
                  useGridLayout
                    ? (filter.colClassName ?? "lg:col-span-2")
                    : "md:w-[200px]",
                  filter.className,
                )}
              >
                <CustomDropDown
                  options={filter.options ?? []}
                  value={filter.value}
                  className="w-full rounded-xl! border-border"
                  isLoading={filter?.loading || false}
                  selectHeight={48}
                  loadingText={filter?.loadingText || "Loading..."}
                  placeholder={filter.placeholder ?? "All"}
                  onChange={filter.onChange || (() => {})}
                  searchEnabled={isSearchenabled}
                  showClearButton={filter.showClearButton ?? true}
                />
              </FilterField>
            );
          }

          if (filter.type === "date") {
            return (
              <FilterField
                key={filter.key}
                label={filter.label ?? filter.placeholder}
                className={cn(
                  useGridLayout
                    ? (filter.colClassName ?? "lg:col-span-2")
                    : "md:w-[200px]",
                  filter.className,
                )}
              >
                <Input
                  type="date"
                  placeholder={filter.placeholder}
                  value={filter.value || ""}
                  onChange={(e) => filter.onChange?.(e.target.value)}
                  className="h-12 rounded-xl border-border bg-background transition-colors duration-200 focus-visible:ring-1 focus-visible:ring-primary"
                />
              </FilterField>
            );
          }

          if (filter.type === "date-range") {
            const value: DateRangeValue = {
              from: filter.value?.from
                ? typeof filter.value.from === "string"
                  ? parseISO(filter.value.from)
                  : filter.value.from
                : undefined,
              to: filter.value?.to
                ? typeof filter.value.to === "string"
                  ? parseISO(filter.value.to)
                  : filter.value.to
                : undefined,
            };
            return (
              <FilterField
                key={filter.key}
                label={filter.label ?? "Date range"}
                className={cn(
                  useGridLayout
                    ? (filter.colClassName ?? "lg:col-span-4")
                    : "md:min-w-[280px]",
                  filter.className,
                )}
              >
                <RangePicker
                  value={value}
                  onChange={filter.onChange || (() => {})}
                  disabled={{ after: new Date() }}
                  startDatePlaceholder="Start date"
                  endDatePlaceholder="End date"
                  className="h-12 w-full min-w-0 rounded-xl border-border bg-background"
                />
              </FilterField>
            );
          }

          return null;
        })}
      </div>
    </GlobalCard>
  );
}
