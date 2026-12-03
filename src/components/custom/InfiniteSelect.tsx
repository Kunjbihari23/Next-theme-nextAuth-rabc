"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { Spinner } from "@/components/ui/Loader";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useInfiniteSelect } from "@/hooks/use-infinite-select";
import { cn } from "@/lib/utils";
import { fieldTriggerClassName } from "./field-appearance";
import { FieldLabel } from "@/components/common/RequiredLabel";
import { TruncatedWithTooltip } from "@/components/common/TruncatedWithTooltip";
import { InfiniteSelectProps } from "./types";

const InfiniteSelect = ({
  url,
  label,
  value,
  onChange,
  placeholder = "Select an option",
  className,
  disabled = false,
  maxHeight = 250,
  selectHeight = 40,
  searchEnabled = true,
  showClearButton = true,
  prefixIcon,
  labelKey = "label",
  valueKey = "value",
  iconKey = "icon",
  additionalParams = {},
  searchKey = "search",
  staleTime,
  gcTime,
  filterOption,
  error = false,
  requestConfig,
  errorMessage,
  required,
  selectedLabel,
  getOptionTag,
}: InfiniteSelectProps) => {
  const hasError = error || Boolean(errorMessage);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [popoverWidth, setPopoverWidth] = useState<number | string>("auto");
  const [open, setOpen] = useState(false);
  const [isTriggerHovered, setIsTriggerHovered] = useState(false);

  const {
    options,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    searchTerm,
    setSearchTerm,
  } = useInfiniteSelect({
    url,
    searchKey,
    additionalParams,
    enabled: open,
    staleTime,
    gcTime,
    requestConfig,
  });

  const observer = useRef<IntersectionObserver | null>(null);
  const lastElementRef = useCallback(
    (node: HTMLDivElement) => {
      if (isLoading || isFetchingNextPage) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      });
      if (node) observer.current.observe(node);
    },
    [isLoading, isFetchingNextPage, hasNextPage, fetchNextPage],
  );

  useEffect(() => {
    const updateWidth = () => {
      if (triggerRef.current) {
        setPopoverWidth(triggerRef.current.getBoundingClientRect().width);
      }
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, [open]);

  const getLabel = useCallback(
    (item: Record<string, unknown>) => {
      if (!item) return "Unknown";
      if (Array.isArray(labelKey)) {
        for (const key of labelKey) {
          const v = item[key];
          if (v != null && v !== "") return String(v);
        }
        return "Unknown";
      }
      const v = item[labelKey];
      return v != null && v !== "" ? String(v) : "Unknown";
    },
    [labelKey],
  );

  const selectedOption = options.find(
    (opt) => String(opt[valueKey]) === String(value),
  );

  const rawSelectedIcon = selectedOption?.[iconKey];
  const selectedIconSrc =
    selectedOption != null &&
    typeof rawSelectedIcon === "string" &&
    rawSelectedIcon.length > 0
      ? rawSelectedIcon
      : null;

  const displayLabel = selectedOption
    ? getLabel(selectedOption)
    : value
      ? selectedLabel || "Selected..."
      : placeholder;

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {label && (
        <label className="text-sm font-medium text-foreground">
          <FieldLabel label={label} required={required} />
        </label>
      )}

      <div
        className={cn(
          "relative",
          (isLoading || disabled) && "cursor-not-allowed",
        )}
      >
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              ref={triggerRef}
              variant="outline"
              style={{ height: `${selectHeight}px` }}
              aria-invalid={hasError}
              className={cn(
                "h-11 w-full justify-between rounded-xl border-border/80 bg-input/95 pr-8 text-left font-normal shadow-none transition-colors hover:border-primary/25 hover:bg-input focus-visible:border-primary/40 focus-visible:ring-primary/20",
                fieldTriggerClassName,
                !value && "text-muted-foreground",
                hasError &&
                  "border-destructive/60! ring-destructive/15! focus-visible:border-destructive! focus-visible:ring-destructive/20! dark:border-red-400/45! dark:ring-red-400/10! dark:focus-visible:border-red-400! dark:focus-visible:ring-red-400/15!",
              )}
              disabled={disabled}
              onMouseEnter={() => setIsTriggerHovered(true)}
              onMouseLeave={() => setIsTriggerHovered(false)}
            >
              <span className="flex min-w-0 items-center gap-2 overflow-hidden">
                {prefixIcon && (
                  <span className="shrink-0 text-muted-foreground">
                    {prefixIcon}
                  </span>
                )}
                {selectedIconSrc ? (
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border/50 bg-secondary">
                    <Image
                      src={selectedIconSrc}
                      alt=""
                      width={18}
                      height={18}
                      className="h-4.5 w-4.5 object-contain"
                    />
                  </div>
                ) : null}
                <TruncatedWithTooltip className="mr-2 truncate">
                  {displayLabel}
                </TruncatedWithTooltip>
              </span>
              <div className="flex shrink-0 items-center gap-1">
                {showClearButton && value && isTriggerHovered ? (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange(null);
                      setSearchTerm("");
                    }}
                    className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                    aria-label="Clear selection"
                    role="button"
                  >
                    <X className="h-3.5 w-3.5" />
                  </div>
                ) : (
                  <ChevronsUpDown className="h-4 w-4 opacity-50" />
                )}
              </div>
            </Button>
          </PopoverTrigger>

          <PopoverContent
            align="start"
            className="rounded-xl border border-border/80 p-0 shadow-lg"
            style={{ width: popoverWidth }}
          >
            <Command shouldFilter={false}>
              {searchEnabled && (
                <CommandInput
                  placeholder="Search..."
                  value={searchTerm}
                  onValueChange={setSearchTerm}
                />
              )}

              <CommandList style={{ maxHeight }}>
                {isLoading && options.length === 0 ? (
                  <div className="flex items-center justify-center gap-2 p-4 text-center text-sm text-muted-foreground">
                    <Spinner size="1rem" thickness="2px" />
                    Loading...
                  </div>
                ) : (
                  <>
                    {options.filter((opt) =>
                      filterOption ? filterOption(opt) : true,
                    ).length === 0 &&
                      !isLoading && (
                        <CommandEmpty>No option found.</CommandEmpty>
                      )}

                    <CommandGroup>
                      {options
                        .filter((opt) =>
                          filterOption ? filterOption(opt) : true,
                        )
                        .map((item, index) => {
                          const itemLabel = getLabel(item);
                          const rawItemIcon = item[iconKey];
                          const itemIconSrc =
                            typeof rawItemIcon === "string" &&
                            rawItemIcon.length > 0
                              ? rawItemIcon
                              : null;
                          return (
                            <CommandItem
                              key={`${item[valueKey]}-${index}`}
                              value={`${String(item[valueKey])}-${itemLabel}-${index}`}
                              className="flex items-center gap-2"
                              onSelect={() => {
                                onChange(
                                  item[valueKey] as
                                    | string
                                    | number
                                    | string[]
                                    | number[]
                                    | null,
                                  item,
                                );
                                setOpen(false);
                              }}
                            >
                              <div className="min-w-0 flex-1">
                                <TooltipProvider>
                                  <Tooltip delayDuration={300}>
                                    <TooltipTrigger asChild>
                                      <div className="flex w-full items-center gap-2 truncate text-left">
                                        {itemIconSrc ? (
                                          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border/50 bg-secondary">
                                            <Image
                                              src={itemIconSrc}
                                              alt=""
                                              width={18}
                                              height={18}
                                              className="h-4.5 w-4.5 object-contain"
                                            />
                                          </div>
                                        ) : null}
                                        <span className="truncate">
                                          {itemLabel}
                                        </span>
                                        {getOptionTag?.(item) ? (
                                          <span className="ml-auto shrink-0 rounded-full border border-border/70 bg-muted/60 px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                                            {getOptionTag(item)}
                                          </span>
                                        ) : null}
                                      </div>
                                    </TooltipTrigger>
                                    <TooltipContent
                                      side="right"
                                      className="z-9999 max-w-75 wrap-break-words"
                                    >
                                      <p>{itemLabel}</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </div>
                              <Check
                                className={cn(
                                  "ml-auto h-4 w-4 text-primary",
                                  String(value) === String(item[valueKey])
                                    ? "opacity-100"
                                    : "opacity-0",
                                )}
                              />
                            </CommandItem>
                          );
                        })}

                      {hasNextPage && (
                        <div
                          ref={lastElementRef}
                          className="flex justify-center p-2"
                        >
                          <Spinner
                            size="1rem"
                            thickness="2px"
                            className="text-muted-foreground"
                          />
                        </div>
                      )}
                    </CommandGroup>
                  </>
                )}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
      {errorMessage ? (
        <p className="text-sm text-destructive dark:text-red-400">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
};

export default InfiniteSelect;
