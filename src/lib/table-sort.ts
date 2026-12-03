import type { SortingState } from "@tanstack/react-table";

/**
 * URL sort string ("name.asc") <-> TanStack SortingState, for server-sorted
 * tables. `allowed` is the module's sort list, so a hand-edited URL can't
 * send an unknown sort to the API.
 */
export function toSortingState(sort: string | null | undefined): SortingState {
  if (!sort) return [];
  const [id, dir] = sort.split(".");
  return id ? [{ id, desc: dir === "desc" }] : [];
}

export function fromSortingState<S extends string>(
  next: SortingState,
  allowed: readonly S[],
): S | null {
  const first = next[0];
  if (!first) return null;
  const value = `${first.id}.${first.desc ? "desc" : "asc"}`;
  return allowed.find((s) => s === value) ?? null;
}
