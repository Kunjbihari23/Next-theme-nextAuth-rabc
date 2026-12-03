"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

import { cn } from "@/lib/utils";

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

function TabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
  const listRef = React.useRef<HTMLDivElement>(null);

  // On narrow screens the strip scrolls sideways,
  // so keep the active tab in view (on load and whenever it changes).
  React.useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const reveal = () => {
      const active = list.querySelector<HTMLElement>('[data-state="active"]');
      if (!active || list.scrollWidth <= list.clientWidth) return;
      const left =
        active.getBoundingClientRect().left -
        list.getBoundingClientRect().left +
        list.scrollLeft;
      const right = left + active.offsetWidth;
      if (left < list.scrollLeft) list.scrollLeft = left - 8;
      else if (right > list.scrollLeft + list.clientWidth)
        list.scrollLeft = right - list.clientWidth + 8;
    };
    reveal();
    const observer = new MutationObserver(reveal);
    observer.observe(list, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-state"],
    });
    // A plain mouse wheel only scrolls vertically; scroll the strip sideways
    // while it overflows.
    const onWheel = (e: WheelEvent) => {
      if (list.scrollWidth <= list.clientWidth) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      list.scrollLeft += e.deltaY;
    };
    list.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      observer.disconnect();
      list.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <TabsPrimitive.List
      ref={listRef}
      data-slot="tabs-list"
      className={cn(
        "bg-muted border-border border text-muted-foreground inline-flex h-11 w-fit max-w-full items-center justify-start overflow-x-auto overscroll-x-contain rounded-xl p-0.75 gap-2!",
        className,
      )}
      {...props}
    />
  );
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "cursor-pointer data-[state=active]:border-border data-[state=active]:border  data-[state=active]:bg-accent-foreground  data-[state=active]:text-primary-foreground hover:bg-muted/50 hover:border-accent/120 hover:border-dashed focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring  text-foreground  inline-flex h-[calc(100%-1px)] flex-none items-center justify-center gap-1.5 rounded-full border border-transparent px-3 py-1 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-3 focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:shadow-sm [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
