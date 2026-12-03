/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { MouseEvent, useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";
import { ArrowRightLeft, Calendar as CalendarIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useCloseOnScroll } from "@/hooks/use-close-on-scroll";
import { cn } from "@/lib/utils";
import { fieldTriggerClassName } from "./field-appearance";
import { APP_DISPLAY_DATE_FNS } from "@/utils/date-utils";
import { DateRangeValue, RangePickerProps } from "./types";
import { useTranslations } from "next-intl";

const dateRangeToValue = (range: DateRange | undefined): DateRangeValue => ({
  from: range?.from,
  to: range?.to,
});

const RangePicker = ({
  value,
  onChange,
  className,
  startDatePlaceholder = "Start Date",
  endDatePlaceholder = "End Date",
  allowClear = true,
  error = false,
  ...calendarProps
}: RangePickerProps) => {
  const [confirmedRange, setConfirmedRange] = useState<DateRange | undefined>({
    from: value?.from,
    to: value?.to,
  });
  const [tempRange, setTempRange] = useState<DateRange | undefined>(
    confirmedRange,
  );
  const tCommon = useTranslations("Common");

  const [isTriggerHovered, setIsTriggerHovered] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (value?.from || value?.to) {
      setConfirmedRange({ from: value?.from, to: value?.to });
      setTempRange({ from: value?.from, to: value?.to });
      return;
    }

    setConfirmedRange(undefined);
    setTempRange(undefined);
  }, [value]);

  const handleSelect = (range: DateRange | undefined) => {
    setTempRange(range);
  };

  const handleOk = () => {
    setConfirmedRange(tempRange);
    onChange(dateRangeToValue(tempRange));
    setIsOpen(false);
  };

  const handleCancel = () => {
    setTempRange(confirmedRange);
    setIsOpen(false);
  };

  const handleClear = (e: MouseEvent) => {
    e.stopPropagation();
    setConfirmedRange(undefined);
    setTempRange(undefined);
    onChange({ from: undefined, to: undefined });
    setIsOpen(false);
  };

  const formattedStart = confirmedRange?.from
    ? format(confirmedRange.from, APP_DISPLAY_DATE_FNS)
    : null;
  const formattedEnd = confirmedRange?.to
    ? format(confirmedRange.to, APP_DISPLAY_DATE_FNS)
    : null;

  const showClear = allowClear && (formattedStart || formattedEnd);
  const today = new Date();
  const currentYear = today.getFullYear();
  const fromYear = currentYear - 50;
  const toYear = currentYear;

  const closeCalendar = useCallback(() => setIsOpen(false), []);
  useCloseOnScroll(isOpen, closeCalendar);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-invalid={!!error}
          className={cn(
            "h-11 w-full justify-between gap-2 rounded-xl border-border/80 bg-input/95 px-3 text-sm font-normal shadow-none transition-colors hover:border-primary/25 hover:bg-input focus-visible:border-primary/40 focus-visible:ring-primary/20",
            fieldTriggerClassName,
            error &&
              "border-destructive/60! ring-destructive/15! focus-visible:border-destructive! focus-visible:ring-destructive/20! dark:border-red-400/45! dark:ring-red-400/10! dark:focus-visible:border-red-400! dark:focus-visible:ring-red-400/15!",
            className,
          )}
          onMouseEnter={() => setIsTriggerHovered(true)}
          onMouseLeave={() => setIsTriggerHovered(false)}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
            <div
              className={cn(
                "min-w-0 flex-1 truncate text-right transition-colors",
                !formattedStart && "text-muted-foreground",
              )}
            >
              {formattedStart || startDatePlaceholder}
            </div>

            <ArrowRightLeft className="h-4 w-4 shrink-0 text-muted-foreground" />

            <div
              className={cn(
                "min-w-0 flex-1 truncate text-left transition-colors",
                !formattedEnd && "text-muted-foreground",
              )}
            >
              {formattedEnd || endDatePlaceholder}
            </div>
          </div>

          {showClear && isTriggerHovered ? (
            <span
              role="button"
              onClick={handleClear}
              className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
              aria-label="Clear date range"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          ) : (
            <CalendarIcon className="h-4 w-4 shrink-0 opacity-50" />
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        data-calendar-popover=""
        className="z-200 w-auto min-w-[17.5rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-border/80 bg-background p-0 shadow-lg"
        align="start"
        sideOffset={4}
        collisionPadding={16}
      >
        <Calendar
          initialFocus
          mode="range"
          defaultMonth={tempRange?.from || new Date()}
          selected={tempRange}
          onSelect={handleSelect}
          numberOfMonths={1}
          captionLayout="dropdown"
          fromYear={fromYear}
          toYear={toYear}
          reverseYears
          {...calendarProps}
        />

        {tempRange?.from && tempRange?.to && (
          <div className="flex justify-end gap-2 border-t border-border/70 px-3 py-2">
            <Button variant="outline" size="sm" onClick={handleCancel}>
              {tCommon("cancel")}
            </Button>
            <Button size="sm" onClick={handleOk}>
              {tCommon("ok")}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default RangePicker;
