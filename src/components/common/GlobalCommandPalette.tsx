"use client";

import { Fragment, useState, type ReactNode } from "react";
import { CornerDownLeft, Search } from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import Loader from "@/components/ui/Loader";
import { cn } from "@/lib/utils";
import { searchWords } from "@/utils/command-search";
import type {
  CommandPaletteTriggerProps,
  GlobalCommandPaletteProps,
} from "./type";

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Wraps every query word found in `text` in a <mark>. */
function Highlight({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return <>{text}</>;
  const parts = text.split(
    new RegExp(`(${words.map(escapeRegExp).join("|")})`, "gi"),
  );
  return (
    <>
      {parts.map((part, i) =>
        i % 2 ? (
          <mark
            key={i}
            className="rounded-sm bg-primary/15 px-0.5 text-current"
          >
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-5 items-center justify-center rounded-md border border-border bg-muted px-1.5 py-0.5 font-sans text-[11px] text-muted-foreground">
      {children}
    </kbd>
  );
}

/**
 * ⌘K-style search dialog: type, pick a grouped result with ↑↓ and Enter.
 * The caller builds the groups for each query (`getGroups`), so it works for
 * static lists, cached data or a server search (`onQueryChange` + `loading`).
 * Pair with `useCommandPaletteShortcut` and `CommandPaletteTrigger`.
 */
export function GlobalCommandPalette({
  open,
  onOpenChange,
  getGroups,
  onQueryChange,
  title,
  description,
  placeholder = "Search…",
  emptyText,
  loading = false,
}: GlobalCommandPaletteProps) {
  const [query, setQuery] = useState("");
  const words = searchWords(query);
  const groups = getGroups(query).filter((g) => g.items.length);

  const changeQuery = (next: string) => {
    setQuery(next);
    onQueryChange?.(next);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) changeQuery("");
      }}
      title={title}
      description={description}
      className="top-[12vh] translate-y-0 rounded-2xl sm:max-w-2xl"
      showCloseButton={false}
      commandProps={{ shouldFilter: false, loop: true }}
    >
      <CommandInput
        value={query}
        onValueChange={changeQuery}
        placeholder={placeholder}
      />
      <CommandList className="max-h-[min(60vh,28rem)]">
        {loading ? (
          <div className="py-6">
            <Loader />
          </div>
        ) : (
          <CommandEmpty>
            {emptyText ?? `No results for ‘${query.trim()}’`}
          </CommandEmpty>
        )}

        {groups.map((group) => (
          <CommandGroup key={group.heading} heading={group.heading}>
            {group.items.map((item) => (
              <CommandItem
                key={item.id}
                value={item.id}
                onSelect={() => {
                  onOpenChange(false);
                  changeQuery("");
                  item.onSelect();
                }}
                className="gap-3"
              >
                {item.icon ? (
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    {item.icon}
                  </span>
                ) : null}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    <Highlight text={item.label} words={words} />
                  </span>
                  {item.description ? (
                    <span className="block truncate text-xs text-muted-foreground">
                      {item.description}
                    </span>
                  ) : null}
                </span>
                {item.meta ? (
                  <span className="max-w-[40%] shrink-0 truncate text-xs text-muted-foreground">
                    {item.meta}
                  </span>
                ) : null}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>

      <div className="hidden items-center gap-4 border-t border-border px-4 py-2.5 text-xs text-muted-foreground sm:flex">
        <span className="flex items-center gap-1.5">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          Navigate
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>
            <CornerDownLeft className="size-3" aria-hidden />
          </Kbd>
          Open
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>Esc</Kbd>
          Close
        </span>
      </div>
    </CommandDialog>
  );
}

/** Looks like a search field; opens the palette. */
export function CommandPaletteTrigger({
  onClick,
  placeholder = "Search",
  shortcut = "⌘K",
  className,
}: CommandPaletteTriggerProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      aria-keyshortcuts="Control+K Meta+K /"
      className={cn(
        "group flex h-11 w-full items-center gap-3 rounded-xl border border-border/80 bg-background pr-2 pl-1.5 text-left text-sm text-muted-foreground shadow-sm transition-[border-color,box-shadow] hover:border-primary/45 focus-visible:border-primary/45 focus-visible:ring-2 focus-visible:ring-primary/15 focus-visible:outline-none",
        className,
      )}
    >
      <span className="flex size-8 items-center justify-center rounded-lg bg-muted/70 text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
        <Search className="size-4" aria-hidden />
      </span>
      <span className="flex-1 truncate">{placeholder}</span>
      {shortcut ? (
        <kbd className="hidden rounded-md border border-border bg-muted px-1.5 py-0.5 font-sans text-[11px] text-muted-foreground sm:block">
          {shortcut}
        </kbd>
      ) : null}
    </button>
  );
}
