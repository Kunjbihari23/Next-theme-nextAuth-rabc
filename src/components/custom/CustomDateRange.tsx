/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { MouseEvent, useEffect, useState } from "react";
import { DateRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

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
  [key: string]: any;
}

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
  // confirmed value
  const [confirmedRange, setConfirmedRange] = useState<DateRange | undefined>({
    from: value?.from,
    to: value?.to,
  });
  // temporary selection until OK
  const [tempRange, setTempRange] = useState<DateRange | undefined>(
    confirmedRange,
  );

  const [isTriggerHovered, setIsTriggerHovered] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (value?.from || value?.to) {
      const next = { from: value?.from, to: value?.to };
      setConfirmedRange(next);
      setTempRange(next);
    } else {
      setConfirmedRange(undefined);
      setTempRange(undefined);
    }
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
    setTempRange(confirmedRange); // revert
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
    ? format(confirmedRange.from, "dd-MM-yyyy")
    : null;
  const formattedEnd = confirmedRange?.to
    ? format(confirmedRange.to, "dd-MM-yyyy")
    : null;

  const showClear = allowClear && (formattedStart || formattedEnd);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <div
          role="button"
          tabIndex={0}
          className={cn(
            "CustomInput! flex h-12 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 text-sm shadow-none transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            error && "border-red-500 ring-red-500/50",
            className,
          )}
          onMouseEnter={() => setIsTriggerHovered(true)}
          onMouseLeave={() => setIsTriggerHovered(false)}
        >
          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
            <div
              className={cn(
                "min-w-0 flex-1 cursor-pointer truncate text-left font-normal transition-colors sm:text-right",
                !formattedStart && "text-muted-foreground",
              )}
            >
              {formattedStart || startDatePlaceholder}
            </div>

            <span className="shrink-0 text-muted-foreground">
              <svg
                viewBox="0 0 1024 1024"
                focusable="false"
                data-icon="swap-right"
                width="1em"
                height="1em"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M873.1 596.2l-164-208A32 32 0 00684 376h-64.8c-6.7 0-10.4 7.7-6.3 13l144.3 183H152c-4.4 0-8 3.6-8 8v60c0 4.4 3.6 8 8 8h695.9c26.8 0 41.7-30.8 25.2-51.8z"></path>
              </svg>
            </span>

            <div
              className={cn(
                "min-w-0 flex-1 cursor-pointer truncate text-left font-normal transition-colors",
                !formattedEnd && "text-muted-foreground",
              )}
            >
              {formattedEnd || endDatePlaceholder}
            </div>
          </div>

          {showClear && isTriggerHovered ? (
            <div
              onClick={handleClear}
              className="p-1  text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Clear selection"
            >
              <svg
                fillRule="evenodd"
                viewBox="64 64 896 896"
                focusable="false"
                data-icon="close-circle"
                width="1em"
                height="1em"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M512 64c247.4 0 448 200.6 448 448S759.4 960 512 960 64 759.4 64 512 264.6 64 512 64zm127.98 274.82h-.04l-.08.06L512 466.75 384.14 338.88c-.04-.05-.06-.06-.08-.06a.12.12 0 00-.07 0c-.03 0-.05.01-.09.05l-45.02 45.02a.2.2 0 00-.05.09.12.12 0 000 .07v.02a.27.27 0 00.06.06L466.75 512 338.88 639.86c-.05.04-.06.06-.06.08a.12.12 0 000 .07c0 .03.01.05.05.09l45.02 45.02a.2.2 0 00.09.05.12.12 0 00.07 0c.02 0 .04-.01.08-.05L512 557.25l127.86 127.87c.04.04.06.05.08.05a.12.12 0 00.07 0c.03 0 .05-.01.09-.05l45.02-45.02a.2.2 0 00.05-.09.12.12 0 000-.07v-.02a.27.27 0 00-.05-.06L557.25 512l127.87-127.86c.04-.04.05-.06.05-.08a.12.12 0 000-.07c0-.03-.01-.05-.05-.09l-45.02-45.02a.2.2 0 00-.09-.05.12.12 0 00-.07 0z"></path>
              </svg>
            </div>
          ) : (
            <CalendarIcon className="h-4 w-4 shrink-0 opacity-50" />
          )}
        </div>
      </PopoverTrigger>

      <PopoverContent className="w-auto p-2" align="start">
        <Calendar
          initialFocus
          mode="range"
          defaultMonth={tempRange?.from || new Date()}
          selected={tempRange}
          onSelect={handleSelect}
          numberOfMonths={1}
          {...calendarProps}
        />

        {/* Show actions only when both dates are selected */}
        {tempRange?.from && tempRange?.to && (
          <div className="flex justify-end gap-2 border-t pt-2 mt-2">
            <Button variant="outline" size="sm" onClick={handleCancel}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleOk}>
              OK
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default RangePicker;
