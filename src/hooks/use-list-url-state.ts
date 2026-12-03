"use client";

import { useCallback, useState } from "react";
import {
  createParser,
  parseAsNumberLiteral,
  parseAsStringLiteral,
  useQueryStates,
  type Nullable,
  type UseQueryStatesKeysMap,
  type Values,
} from "nuqs";
import { isValid, parseISO } from "date-fns";
import { DEFAULT_PAGE_SIZE_OPTIONS } from "@/components/common/TablePagination";

/*
 * Parsers for list state kept in the URL. Each one rejects bad input (a typo,
 * an edited or old link) by returning null, so the field falls back to its
 * default instead of breaking the page.
 */

const MAX_PAGE = 100_000;
const MAX_SEARCH_LENGTH = 200;

/** `?page=` - whole number 1 … 100000, default 1. */
export const pageParser = createParser({
  parse: (v) => {
    if (!/^\d{1,6}$/.test(v)) return null;
    const n = Number(v);
    return n >= 1 && n <= MAX_PAGE ? n : null;
  },
  serialize: String,
}).withDefault(1);

/** `?limit=` - one of the table's page-size options, default 10. */
export const limitParser = parseAsNumberLiteral(
  DEFAULT_PAGE_SIZE_OPTIONS,
).withDefault(10);

/** `?q=` - search text, trimmed to 200 characters, default "". */
export const searchParser = createParser({
  parse: (v) => v.slice(0, MAX_SEARCH_LENGTH),
  serialize: (v: string) => v,
}).withDefault("");

/** A positive whole-number id kept as a string (select filter values are strings). */
export const idParser = createParser({
  parse: (v) => (/^[1-9]\d{0,9}$/.test(v) ? v : null),
  serialize: (v: string) => v,
});

/** `yyyy-MM-dd` calendar date; anything else is dropped (it would crash date maths). */
export const dateParser = createParser({
  parse: (v) =>
    /^\d{4}-\d{2}-\d{2}$/.test(v) && isValid(parseISO(v)) ? v : null,
  serialize: (v: string) => v,
}).withDefault("");

/** A value from a fixed list (status, yes/no …). */
export const literalParser = <const T extends string>(values: readonly T[]) =>
  parseAsStringLiteral(values);

function defaultsOf<K extends UseQueryStatesKeysMap>(keys: K): Values<K> {
  return Object.fromEntries(
    Object.entries(keys).map(([k, p]) => [k, p.defaultValue ?? null]),
  ) as Values<K>;
}

export type ListStatePatch<K extends UseQueryStatesKeysMap> = Partial<
  Nullable<Values<K>>
>;

/**
 * List state (search, page, page size, filters) that survives leaving the page:
 * coming back, refreshing or opening a shared link shows the same results.
 *
 * - `keys` must be a module-level constant (stable reference).
 * - `syncUrl: false` keeps the same state in memory only - for a list shown as
 *   a tab inside another page, where it must not write to that page's URL.
 * - Setting a key to `null` resets it to its default. Defaults stay out of the
 *   URL, so a plain list keeps a clean link.
 * - Updates replace the current history entry: Back still leaves the list in
 *   one step, as before.
 */
export function useListUrlState<K extends UseQueryStatesKeysMap>(
  keys: K,
  { syncUrl }: { syncUrl: boolean },
) {
  const [urlValues, setUrlValues] = useQueryStates(keys, {
    history: "replace",
    scroll: false,
    clearOnDefault: true,
  });
  const [localValues, setLocalValues] = useState<Values<K>>(() =>
    defaultsOf(keys),
  );

  const setValues = useCallback(
    (patch: ListStatePatch<K>) => {
      if (syncUrl) {
        void setUrlValues(patch);
        return;
      }
      setLocalValues((prev) => {
        const next = { ...prev } as Record<string, unknown>;
        for (const [k, v] of Object.entries(patch)) {
          next[k] = v ?? keys[k]?.defaultValue ?? null;
        }
        return next as Values<K>;
      });
    },
    [syncUrl, setUrlValues, keys],
  );

  return [syncUrl ? urlValues : localValues, setValues] as const;
}
