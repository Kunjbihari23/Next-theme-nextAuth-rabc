"use client";

import * as React from "react";
import { format, isValid, max, min, parse } from "date-fns";
import { Matcher } from "react-day-picker";
import { Calendar as CalendarIcon, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { fieldTriggerClassName } from "./field-appearance";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useCloseOnScroll } from "@/hooks/use-close-on-scroll";
import { APP_API_DATE_FNS, APP_DISPLAY_DATE_FNS } from "@/utils/date-utils";
import { CustomDatePickerProps } from "./types";
import { useTranslations } from "next-intl";
import { FormFieldLabel } from "./FormFieldLabel";

function toConfirmedDate(value?: Date | string): Date | undefined {
  if (value == null || value === "") return undefined;
  if (value instanceof Date) {
    return isValid(value) ? value : undefined;
  }
  const parsed = parse(value, APP_API_DATE_FNS, new Date());
  if (isValid(parsed)) return parsed;
  const fallback = new Date(value);
  return isValid(fallback) ? fallback : undefined;
}

/** Dates from one-sided matchers; `{ before, after }` intervals don't bound navigation. */
function getMatcherBounds(
  matchers: Matcher[],
  key: "before" | "after",
): Date[] {
  const otherKey = key === "before" ? "after" : "before";
  return matchers.flatMap((matcher) => {
    if (typeof matcher !== "object" || otherKey in matcher) return [];
    const bound = (matcher as Record<string, unknown>)[key];
    return bound instanceof Date ? [bound] : [];
  });
}

export function CustomDatePicker({
  value,
  onChange,
  placeholder,
  className,
  label,
  name,
  required,
  errorMessage,
  allowClear = true,
  error = false,
  disabled: externalDisabled,
  disableFuture = true,
  fromYear: fromYearProp,
  toYear: toYearProp,
  startMonth: startMonthProp,
  endMonth: endMonthProp,
  modifiers,
  modifiersClassNames,
}: CustomDatePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isTriggerHovered, setIsTriggerHovered] = React.useState(false);
  const t = useTranslations("CustomDatePicker");
  const isFieldDisabled =
    typeof externalDisabled === "boolean" && externalDisabled;

  const confirmedDate = React.useMemo(() => toConfirmedDate(value), [value]);

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;
    onChange(date);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent | React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onChange(undefined);
    setIsOpen(false);
  };

  const showClear = allowClear && !!confirmedDate;
  const today = React.useMemo(() => new Date(), []);
  const currentYear = today.getFullYear();
  const startMonth = startMonthProp;
  const endMonth = endMonthProp;
  const fromYear =
    fromYearProp ?? startMonth?.getFullYear() ?? currentYear - 50;
  const toYear = toYearProp ?? endMonth?.getFullYear() ?? currentYear + 5;

  const calendarDisabled = React.useMemo(() => {
    const matchers: Matcher[] = disableFuture ? [{ after: today }] : [];
    if (startMonth) matchers.push({ before: startMonth });
    if (endMonth) matchers.push({ after: endMonth });
    if (externalDisabled && typeof externalDisabled !== "boolean") {
      if (Array.isArray(externalDisabled)) matchers.push(...externalDisabled);
      else matchers.push(externalDisabled);
    }
    return matchers;
  }, [disableFuture, endMonth, externalDisabled, startMonth, today]);

  // Hide years with nothing selectable, but keep a saved date reachable.
  const navStart = React.useMemo(() => {
    const start = max([
      new Date(fromYear, 0),
      ...getMatcherBounds(calendarDisabled, "before"),
    ]);
    return confirmedDate ? min([start, confirmedDate]) : start;
  }, [calendarDisabled, confirmedDate, fromYear]);

  const navEnd = React.useMemo(() => {
    const end = min([
      new Date(toYear, 11),
      ...getMatcherBounds(calendarDisabled, "after"),
    ]);
    return max(
      confirmedDate ? [end, confirmedDate, navStart] : [end, navStart],
    );
  }, [calendarDisabled, confirmedDate, navStart, toYear]);

  const closeCalendar = React.useCallback(() => setIsOpen(false), []);
  useCloseOnScroll(isOpen, closeCalendar);

  return (
    <div className={cn("space-y-2 w-full", className)}>
      <FormFieldLabel name={name} label={label} required={required} />

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            type="button"
            disabled={isFieldDisabled}
            aria-invalid={!!error || !!errorMessage}
            className={cn(
              "h-11 w-full justify-between rounded-xl border border-border/80 bg-input/95 px-4 py-2.5 text-left text-base font-normal shadow-none transition-colors hover:border-primary/25 hover:bg-input focus-visible:border-primary/40 focus-visible:ring-primary/20 active:scale-100 md:text-sm",
              fieldTriggerClassName,
              (error || errorMessage) &&
                "border-destructive/60! ring-destructive/15! focus-visible:border-destructive! focus-visible:ring-destructive/20! dark:border-red-400/45! dark:ring-red-400/10! dark:focus-visible:border-red-400! dark:focus-visible:ring-red-400/15!",
            )}
            onMouseEnter={() => setIsTriggerHovered(true)}
            onMouseLeave={() => setIsTriggerHovered(false)}
          >
            <div className="flex min-w-0 items-center gap-2 overflow-hidden">
              <CalendarIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span
                className={cn(
                  "truncate",
                  !confirmedDate && "text-muted-foreground",
                )}
              >
                {confirmedDate
                  ? format(confirmedDate, APP_DISPLAY_DATE_FNS)
                  : (placeholder ?? t("pickDate"))}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {showClear ? (
                <div
                  onPointerDown={handleClear}
                  onClick={handleClear}
                  className={cn(
                    "rounded-full p-1 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary",
                    !isTriggerHovered && "opacity-70",
                  )}
                  role="button"
                  aria-label={t("clearDate")}
                >
                  <X className="h-3.5 w-3.5" />
                </div>
              ) : (
                <ChevronDown
                  className={cn(
                    "h-4 w-4 opacity-50 transition-transform duration-200",
                    isOpen && "rotate-180",
                  )}
                />
              )}
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          data-calendar-popover=""
          className="z-200 w-auto min-w-[17.5rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-border/80 bg-background p-0 shadow-lg"
          align="start"
          collisionPadding={16}
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <Calendar
            mode="single"
            selected={confirmedDate}
            onSelect={isFieldDisabled ? undefined : handleDateSelect}
            disabled={calendarDisabled}
            defaultMonth={confirmedDate || new Date()}
            captionLayout="dropdown"
            fromYear={fromYear}
            toYear={toYear}
            startMonth={navStart}
            endMonth={navEnd}
            reverseYears
            initialFocus
            modifiers={modifiers}
            modifiersClassNames={modifiersClassNames}
          />
        </PopoverContent>
      </Popover>
      {errorMessage && (
        <p className="text-sm text-destructive dark:text-red-400" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
