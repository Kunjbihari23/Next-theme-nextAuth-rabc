"use client";

import * as React from "react";
import { Clock, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { fieldTriggerClassName } from "./field-appearance";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTranslations } from "next-intl";
import { CustomTimePickerProps } from "./types";
import { FormFieldLabel } from "./FormFieldLabel";

type Period = "AM" | "PM";

const PERIODS: Period[] = ["AM", "PM"];

/** "01" … "12". */
const HOUR_12_OPTIONS = Array.from({ length: 12 }, (_, i) =>
  String(i + 1).padStart(2, "0"),
);

const MINUTE_OPTIONS = Array.from({ length: 12 }, (_, i) =>
  String(i * 5).padStart(2, "0"),
);

/** Display-only: the picker still reads and emits 24-hour "HH:mm". */
function to12Hour(hour24: string): { hour: string; period: Period } {
  const h = Number(hour24) % 24;
  return {
    hour: String(h % 12 === 0 ? 12 : h % 12).padStart(2, "0"),
    period: h < 12 ? "AM" : "PM",
  };
}

function to24Hour(hour12: string, period: Period): string {
  const h = Number(hour12) % 12;
  return String(period === "PM" ? h + 12 : h).padStart(2, "0");
}

export function CustomTimePicker({
  value,
  onChange,
  label,
  name,
  required,
  errorMessage,
  error,
  disabled,
  className,
  isTimeDisabled,
}: CustomTimePickerProps) {
  const tCommon = useTranslations("Common");
  const [isOpen, setIsOpen] = React.useState(false);
  const hoursListRef = React.useRef<HTMLDivElement>(null);
  const minutesListRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => {
        hoursListRef.current
          ?.querySelector('[aria-selected="true"]')
          ?.scrollIntoView({ block: "center" });
        minutesListRef.current
          ?.querySelector('[aria-selected="true"]')
          ?.scrollIntoView({ block: "center" });
      });
    }
  }, [isOpen]);

  const [hours, minutes] = value ? value.split(":") : ["09", "00"];
  const { hour: hour12, period } = to12Hour(hours);
  const periodLabel = (p: Period) =>
    p === "AM" ? tCommon("timeAm") : tCommon("timePm");
  const formatDisplay = (h24: string, m: string) => {
    const { hour, period: p } = to12Hour(h24);
    return `${hour}:${m} ${periodLabel(p)}`;
  };

  const resolveSelectableTime = React.useCallback(
    (hour: string, minute: string) => {
      const candidate = `${hour}:${minute}`;
      if (!isTimeDisabled?.(candidate)) return candidate;

      const availableMinute = MINUTE_OPTIONS.find(
        (m) => !isTimeDisabled?.(`${hour}:${m}`),
      );
      return availableMinute ? `${hour}:${availableMinute}` : null;
    },
    [isTimeDisabled],
  );

  const isHourDisabled = (hour24: string) => {
    if (!isTimeDisabled) return false;
    return MINUTE_OPTIONS.every((m) => isTimeDisabled(`${hour24}:${m}`));
  };
  const isMinuteDisabled = (minute: string) =>
    isTimeDisabled?.(`${hours}:${minute}`) ?? false;
  const isPeriodDisabled = (p: Period) =>
    HOUR_12_OPTIONS.every((h) => isHourDisabled(to24Hour(h, p)));

  const handleTimeSelect = (type: "h" | "m" | "p", val: string) => {
    let nextTime: string | null;
    if (type === "h") {
      nextTime = resolveSelectableTime(to24Hour(val, period), minutes);
    } else if (type === "m") {
      nextTime = resolveSelectableTime(hours, val);
    } else {
      const nextPeriod = val as Period;
      const sameHour = to24Hour(hour12, nextPeriod);
      // Same clock hour may be blocked in the other half - take the first open one.
      const hour24 = isHourDisabled(sameHour)
        ? HOUR_12_OPTIONS.map((h) => to24Hour(h, nextPeriod)).find(
            (h) => !isHourDisabled(h),
          )
        : sameHour;
      nextTime = hour24 ? resolveSelectableTime(hour24, minutes) : null;
    }

    if (!nextTime || isTimeDisabled?.(nextTime)) return;
    onChange(nextTime);
  };

  /** Select keeps the shown time, even if no column was touched yet. */
  const confirmTime = () => {
    if (!value) {
      const shown =
        resolveSelectableTime(hours, minutes) ??
        HOUR_12_OPTIONS.flatMap((h) =>
          PERIODS.map((p) => resolveSelectableTime(to24Hour(h, p), "00")),
        ).find(Boolean);
      if (shown) onChange(shown);
    }
    setIsOpen(false);
  };

  const displayValue = value
    ? formatDisplay(hours, minutes)
    : tCommon("pickTime");

  return (
    <div className={cn("w-full space-y-2", className)}>
      <FormFieldLabel name={name} label={label} required={required} />
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            type="button"
            disabled={disabled}
            className={cn(
              "h-11 w-full justify-between border px-4 py-2.5 text-left text-base font-normal transition-colors md:text-sm",
              fieldTriggerClassName,
              !value && "text-muted-foreground",
              (error || errorMessage) &&
                "border-destructive/60! ring-destructive/15! focus-visible:border-destructive! focus-visible:ring-destructive/20! dark:border-red-400/45! dark:ring-red-400/10! dark:focus-visible:border-red-400! dark:focus-visible:ring-red-400/15!",
            )}
          >
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 truncate tabular-nums">
                {displayValue}
              </span>
            </div>
            <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className="w-[min(100vw-1.5rem,320px)] overflow-hidden rounded-xl bg-background border border-border/80 p-0 shadow-lg"
          align="start"
          sideOffset={6}
          collisionPadding={8}
        >
          <div className="border-b border-border/60 bg-muted/30 px-3 py-2.5">
            <p className="text-center text-xs font-semibold tabular-nums text-foreground">
              {formatDisplay(hours, minutes)}
            </p>
            <p className="mt-0.5 text-center text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              {tCommon("selectTime")}
            </p>
          </div>

          <div className="flex h-[220px] min-h-0 divide-x divide-border/60 overflow-hidden">
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              <p className="shrink-0 px-2 py-2 text-center text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                {tCommon("hoursShort")}
              </p>
              <div
                ref={hoursListRef}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y px-1.5 pb-2 [-ms-overflow-style:none] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border/80"
                role="listbox"
                aria-label={tCommon("hoursShort")}
                onWheel={(event) => event.stopPropagation()}
              >
                {HOUR_12_OPTIONS.map((h) => {
                  const hourDisabled = isHourDisabled(to24Hour(h, period));
                  return (
                    <button
                      key={h}
                      type="button"
                      role="option"
                      aria-selected={hour12 === h}
                      aria-disabled={hourDisabled}
                      disabled={hourDisabled}
                      onClick={() => handleTimeSelect("h", h)}
                      className={cn(
                        "mb-0.5 w-full rounded-lg py-2 text-sm tabular-nums transition-colors",
                        hour12 === h
                          ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                          : "text-foreground/80 hover:bg-muted",
                        hourDisabled &&
                          "cursor-not-allowed opacity-35 hover:bg-transparent",
                      )}
                    >
                      {h}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              <p className="shrink-0 px-2 py-2 text-center text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                {tCommon("minutesShort")}
              </p>
              <div
                ref={minutesListRef}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y px-1.5 pb-2 [-ms-overflow-style:none] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border/80"
                role="listbox"
                aria-label={tCommon("minutesShort")}
                onWheel={(event) => event.stopPropagation()}
              >
                {MINUTE_OPTIONS.map((m) => {
                  const minuteDisabled = isMinuteDisabled(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      role="option"
                      aria-selected={minutes === m}
                      aria-disabled={minuteDisabled}
                      disabled={minuteDisabled}
                      onClick={() => handleTimeSelect("m", m)}
                      className={cn(
                        "mb-0.5 w-full rounded-lg py-2 text-sm tabular-nums transition-colors",
                        minutes === m
                          ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                          : "text-foreground/80 hover:bg-muted",
                        minuteDisabled &&
                          "cursor-not-allowed opacity-35 hover:bg-transparent",
                      )}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex min-h-0 w-[4.5rem] shrink-0 flex-col overflow-hidden">
              <p className="shrink-0 px-2 py-2 text-center text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                {tCommon("timePeriod")}
              </p>
              <div
                className="min-h-0 flex-1 px-1.5 pb-2"
                role="listbox"
                aria-label={tCommon("timePeriod")}
              >
                {PERIODS.map((p) => {
                  const periodDisabled = isPeriodDisabled(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      role="option"
                      aria-selected={period === p}
                      aria-disabled={periodDisabled}
                      disabled={periodDisabled}
                      onClick={() => handleTimeSelect("p", p)}
                      className={cn(
                        "mb-0.5 w-full rounded-lg py-2 text-sm font-medium transition-colors",
                        period === p
                          ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                          : "text-foreground/80 hover:bg-muted",
                        periodDisabled &&
                          "cursor-not-allowed opacity-35 hover:bg-transparent",
                      )}
                    >
                      {periodLabel(p)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t border-border/60 px-3 py-2.5">
            <Button type="button" size="sm" onClick={confirmTime}>
              {tCommon("select")}
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {errorMessage && (
        <p className="text-sm text-destructive dark:text-red-400">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
