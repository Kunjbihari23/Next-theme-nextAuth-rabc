"use client";

import * as React from "react";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import { DayButton, DayPicker, getDefaultClassNames } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { CalendarCaptionDropdown } from "@/components/ui/CalendarCaptionDropdown";

function CalendarNavButton({
  buttonVariant = "outline",
  className,
  children,
  disabled,
  ...props
}: React.ComponentProps<"button"> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
}) {
  const isDisabled =
    disabled ||
    props["aria-disabled"] === true ||
    props["aria-disabled"] === "true";

  return (
    <Button
      type="button"
      variant={buttonVariant}
      size="icon"
      disabled={isDisabled}
      className={cn(
        "size-8 shrink-0 rounded-lg border-border/80 bg-background p-0 text-foreground shadow-sm transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40",
        "dark:border-white/10 dark:bg-background/80 dark:hover:bg-muted/60",
        className,
      )}
      {...props}
    >
      {children}
    </Button>
  );
}

function CalendarMonth({
  usesDropdownCaption,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  usesDropdownCaption: boolean;
}) {
  if (!usesDropdownCaption) {
    return (
      <div className={cn("flex w-full flex-col gap-4", className)} {...props}>
        {children}
      </div>
    );
  }

  const items = React.Children.toArray(children);
  const grid = items.at(-1);
  const headerItems = items.slice(0, -1);

  if (headerItems.length === 3) {
    const [prevButton, caption, nextButton] = headerItems;

    return (
      <div className={cn("flex w-full min-w-80 flex-col gap-4", className)} {...props}>
        <div className="relative flex h-9 w-full items-center">
          <div className="absolute top-1/2 left-0 z-10 -translate-y-1/2">
            {prevButton}
          </div>
          <div className="flex w-full min-w-0 items-center justify-center px-11">
            {caption}
          </div>
          <div className="absolute top-1/2 right-0 z-10 -translate-y-1/2">
            {nextButton}
          </div>
        </div>
        {grid}
      </div>
    );
  }

  return (
    <div className={cn("flex w-full flex-col gap-4", className)} {...props}>
      {children}
    </div>
  );
}

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  hideNavigation,
  navLayout,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
}) {
  const defaultClassNames = getDefaultClassNames();
  const usesDropdownCaption =
    captionLayout === "dropdown" ||
    captionLayout === "dropdown-months" ||
    captionLayout === "dropdown-years";
  const resolvedNavLayout = usesDropdownCaption ? "around" : navLayout;

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "bg-background group/calendar p-3 [--cell-size:--spacing(8)] in-data-[slot=card-content]:bg-transparent rounded-xl",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className,
      )}
      captionLayout={captionLayout}
      hideNavigation={hideNavigation}
      navLayout={resolvedNavLayout}
      formatters={{
        formatMonthDropdown: (date) => {
          // Use a consistent format to avoid hydration mismatch
          const months = [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec",
          ];
          return months[date?.getMonth()];
        },
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit min-w-80", defaultClassNames.root),
        months: cn(
          "flex gap-4 flex-col md:flex-row relative",
          defaultClassNames.months,
        ),
        month: cn("flex w-full flex-col gap-4", defaultClassNames.month),
        nav: cn(
          "flex items-center gap-1 w-full absolute top-0 inset-x-0 justify-between",
          defaultClassNames.nav,
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-8 shrink-0 rounded-lg border-border/80 bg-background p-0 text-foreground shadow-sm hover:bg-muted aria-disabled:opacity-40",
          defaultClassNames.button_previous,
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-8 shrink-0 rounded-lg border-border/80 bg-background p-0 text-foreground shadow-sm hover:bg-muted aria-disabled:opacity-40",
          defaultClassNames.button_next,
        ),
        month_caption: cn(
          "flex h-[--cell-size] w-full min-w-0 items-center justify-center",
          usesDropdownCaption ? "px-0" : "px-[--cell-size]",
          defaultClassNames.month_caption,
        ),
        dropdowns: cn(
          "flex h-9 w-full min-w-0 items-center justify-center gap-2 text-sm font-medium",
          "[&>*]:min-w-0 [&>*]:flex-1",
          defaultClassNames.dropdowns,
        ),
        dropdown_root: cn("w-full min-w-0", defaultClassNames.dropdown_root),
        dropdown: cn("hidden", defaultClassNames.dropdown),
        caption_label: cn(
          "select-none font-medium",
          captionLayout === "label"
            ? "text-sm"
            : "hidden",
          defaultClassNames.caption_label,
        ),
        table: "w-full border-collapse",
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "text-muted-foreground rounded-xl flex-1 font-normal text-[0.8rem] select-none",
          defaultClassNames.weekday,
        ),
        week: cn("flex w-full mt-2", defaultClassNames.week),
        week_number_header: cn(
          "select-none w-[--cell-size]",
          defaultClassNames.week_number_header,
        ),
        week_number: cn(
          "text-[0.8rem] select-none text-muted-foreground",
          defaultClassNames.week_number,
        ),
        day: cn(
          "relative w-full h-full p-0 text-center group/day aspect-square select-none",
          defaultClassNames.day,
        ),
        // Half-fill accent so range bar meets round start/end pills - no sharp box corners.
        range_start: cn(
          "relative rounded-l-xl bg-transparent [&>button]:relative [&>button]:z-[1]",
          "after:pointer-events-none after:absolute after:inset-y-0 after:left-1/2 after:right-0 after:bg-accent",
          // Same-day range: both start+end - hide connector behind the pill.
          "[&.rdp-range_end]:after:hidden",
          defaultClassNames.range_start,
        ),
        range_middle: cn(
          "relative rounded-none bg-accent",
          defaultClassNames.range_middle,
        ),
        range_end: cn(
          "relative rounded-r-xl bg-transparent [&>button]:relative [&>button]:z-[1]",
          "after:pointer-events-none after:absolute after:inset-y-0 after:left-0 after:right-1/2 after:bg-accent",
          "[&.rdp-range_start]:after:hidden",
          defaultClassNames.range_end,
        ),
        // Today indicator lives on the day button (same size as hover), not the cell.
        today: cn(defaultClassNames.today),
        outside: cn(
          "text-muted-foreground aria-selected:text-muted-foreground",
          defaultClassNames.outside,
        ),
        disabled: cn(
          "text-muted-foreground opacity-50",
          defaultClassNames.disabled,
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        ...components,
        Root: ({ className, rootRef, ...props }) => {
          return (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          );
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return (
              <ChevronLeftIcon className={cn("size-5", className)} {...props} />
            );
          }

          if (orientation === "right") {
            return (
              <ChevronRightIcon
                className={cn("size-5", className)}
                {...props}
              />
            );
          }

          return (
            <ChevronDownIcon className={cn("size-4", className)} {...props} />
          );
        },
        DayButton: CalendarDayButton,
        Dropdown: CalendarCaptionDropdown,
        PreviousMonthButton: (props) => (
          <CalendarNavButton buttonVariant="outline" {...props} />
        ),
        NextMonthButton: (props) => (
          <CalendarNavButton buttonVariant="outline" {...props} />
        ),
        Month: ({ className, children, ...monthProps }) => (
          <CalendarMonth
            usesDropdownCaption={usesDropdownCaption}
            className={className}
            {...monthProps}
          >
            {children}
          </CalendarMonth>
        ),
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-[--cell-size] items-center justify-center text-center">
                {children}
              </div>
            </td>
          );
        },
      }}
      {...props}
    />
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  const isSelectedSingle =
    modifiers.selected &&
    !modifiers.range_start &&
    !modifiers.range_end &&
    !modifiers.range_middle;

  return (
    <Button
      ref={ref}
      type="button"
      variant="ghost"
      size="icon"
      data-day={day?.date?.toISOString()?.split("T")[0]}
      data-today={modifiers.today || undefined}
      data-selected-single={isSelectedSingle || undefined}
      data-range-start={modifiers.range_start || undefined}
      data-range-end={modifiers.range_end || undefined}
      data-range-middle={modifiers.range_middle || undefined}
      className={cn(
        // Match cell size - size-icon (40px) was larger than --cell-size and bloated today/hover.
        "size-auto! h-full! w-full! min-w-[--cell-size] aspect-square rounded-xl!",
        "flex flex-col gap-1 leading-none font-normal [&>span]:text-xs [&>span]:opacity-70",
        // Today: same footprint as hover, not a cell-level fill.
        "data-[today]:bg-primary/15 data-[today]:text-foreground",
        "data-[today]:hover:bg-primary/20",
        // Selection states (override today)
        "data-[selected-single=true]:bg-primary! data-[selected-single=true]:text-primary-foreground!",
        "data-[selected-single=true]:hover:bg-primary! data-[selected-single=true]:hover:text-primary-foreground!",
        "data-[range-middle=true]:rounded-none! data-[range-middle=true]:bg-transparent data-[range-middle=true]:text-accent-foreground",
        "data-[range-start=true]:bg-primary! data-[range-start=true]:text-primary-foreground! data-[range-start=true]:rounded-xl!",
        "data-[range-start=true]:hover:bg-primary! data-[range-start=true]:hover:text-primary-foreground!",
        "data-[range-end=true]:bg-primary! data-[range-end=true]:text-primary-foreground! data-[range-end=true]:rounded-xl!",
        "data-[range-end=true]:hover:bg-primary! data-[range-end=true]:hover:text-primary-foreground!",
        "group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-ring/50 group-data-[focused=true]/day:border-ring",
        defaultClassNames.day,
        className,
      )}
      {...props}
    />
  );
}

export { Calendar, CalendarDayButton };
