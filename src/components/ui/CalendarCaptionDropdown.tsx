"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import type { DropdownProps } from "react-day-picker";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export function CalendarCaptionDropdown({
  options = [],
  value,
  onChange,
  disabled,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const selectedOption = options.find((option) => option.value === value);
  const isYearList = options.length > 12;

  const handleSelect = (nextValue: number) => {
    onChange?.({
      target: { value: String(nextValue) },
    } as React.ChangeEvent<HTMLSelectElement>);
    setOpen(false);
  };

  useEffect(() => {
    if (!open || value === undefined) return;

    const frame = requestAnimationFrame(() => {
      const selectedEl = listRef.current?.querySelector<HTMLElement>(
        `[data-option-value="${value}"]`,
      );
      selectedEl?.scrollIntoView({ block: "center" });
    });

    return () => cancelAnimationFrame(frame);
  }, [open, value, options.length]);

  return (
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            "h-8 w-full min-w-[5.25rem] justify-between gap-1.5 rounded-lg border-border/80 bg-input/95 px-2.5 text-sm font-medium shadow-none",
            "hover:bg-muted/80 focus-visible:border-primary/40 focus-visible:ring-primary/20",
            "dark:border-white/10 dark:bg-background/70 dark:hover:bg-muted/40",
            isYearList && "min-w-[4.75rem]",
          )}
        >
          <span className="truncate">{selectedOption?.label ?? "-"}</span>
          <ChevronDown
            className={cn(
              "size-3.5 shrink-0 opacity-60 transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        data-calendar-caption-dropdown=""
        align="start"
        sideOffset={4}
        collisionPadding={12}
        className={cn(
          "z-300 rounded-xl border border-border/80 bg-popover p-1 text-popover-foreground shadow-lg",
          isYearList ? "min-w-[5.5rem]" : "min-w-[6.5rem]",
        )}
      >
        <div
          ref={listRef}
          data-calendar-caption-dropdown=""
          // Portaled outside the dialog, so its scroll lock would cancel these on document.
          onWheel={(event) => event.stopPropagation()}
          onTouchMove={(event) => event.stopPropagation()}
          className={cn(
            "global-modal-scroll overflow-y-auto overscroll-contain touch-pan-y",
            isYearList ? "max-h-48" : "max-h-56",
          )}
        >
          {options.map((option) => {
            const isSelected = option.value === value;

            return (
              <button
                key={option.value}
                type="button"
                data-option-value={option.value}
                disabled={option.disabled}
                onClick={() => handleSelect(option.value)}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                  "hover:bg-muted focus-visible:bg-muted focus-visible:outline-none",
                  "disabled:pointer-events-none disabled:opacity-50",
                  isSelected && "bg-primary/10 font-medium text-primary",
                )}
              >
                <span className="whitespace-nowrap">{option.label}</span>
                {isSelected ? (
                  <Check className="size-3.5 shrink-0 text-primary" />
                ) : null}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
