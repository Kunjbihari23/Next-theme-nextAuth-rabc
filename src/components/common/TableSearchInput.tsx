"use client";

import { useEffect, useRef, type KeyboardEvent, type Ref } from "react";
import { Input } from "@/components/ui/input";
import useDebounce from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";
import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";

/** Default delay for API-backed table/modal search. */
export const TABLE_SEARCH_DEBOUNCE_MS = 300;

export type TableSearchInputProps = {
  value: string;
  /** Fires on every keystroke (keeps input snappy). */
  onChange: (value: string) => void;
  /**
   * When set with `onDebouncedChange`, fires that callback after this many ms
   * of quiet typing - use for API `search` params. Omit for client-only filter.
   */
  debounceMs?: number;
  onDebouncedChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  /** `sm` = 36px pill, for compact toolbars inside a card. */
  size?: "default" | "sm";
};

export function TableSearchInput({
  value,
  onChange,
  debounceMs,
  onDebouncedChange,
  placeholder,
  className,
  disabled,
  inputRef,
  onKeyDown,
  size = "default",
}: TableSearchInputProps) {
  const sm = size === "sm";
  const tCommon = useTranslations("Common");
  const label = placeholder ?? tCommon("searchPlaceholder");
  const debouncedValue = useDebounce(value, debounceMs ?? 0);
  const onDebouncedChangeRef = useRef(onDebouncedChange);

  useEffect(() => {
    onDebouncedChangeRef.current = onDebouncedChange;
  });

  useEffect(() => {
    if (debounceMs == null || !onDebouncedChangeRef.current) return;
    onDebouncedChangeRef.current(debouncedValue);
  }, [debouncedValue, debounceMs]);

  const clear = () => {
    onChange("");
    // Flush API search immediately - no wait for debounce timer.
    if (debounceMs != null) onDebouncedChangeRef.current?.("");
  };

  return (
    <div className={cn("group relative w-full min-w-0", className)}>
      <div
        className={cn(
          "pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center justify-center",
          sm ? "left-1.5 h-6 w-6 rounded-full" : "left-3 h-8 w-8 rounded-lg",
          "bg-muted/70 text-muted-foreground transition-colors",
          "group-focus-within:bg-primary/10 group-focus-within:text-primary",
        )}
        aria-hidden
      >
        <Search className={sm ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </div>
      <Input
        ref={inputRef}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        spellCheck={false}
        placeholder={label}
        value={value}
        disabled={disabled}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        className={cn(
          sm
            ? "h-9 w-full rounded-full border-border/80 bg-background pr-9 pl-9 text-xs shadow-xs"
            : "h-11 w-full rounded-xl border-border/80 bg-background pr-10 pl-12 text-sm shadow-sm",
          "placeholder:text-muted-foreground/75",
          "transition-[box-shadow,border-color]",
          "focus-visible:border-primary/45 focus-visible:ring-2 focus-visible:ring-primary/15",
          disabled && "opacity-60",
        )}
      />
      {value ? (
        <button
          type="button"
          disabled={disabled}
          onClick={clear}
          className={cn(
            "absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md",
            "text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
            "focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:outline-none",
          )}
          aria-label={tCommon("clearSearch")}
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}
