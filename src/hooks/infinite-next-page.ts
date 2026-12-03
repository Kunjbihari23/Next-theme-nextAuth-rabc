import type { PaginatedResponse } from "./types";

/** Next page index, or undefined when the list is done. */
export function getInfiniteNextPageParam<T>(
  lastPage: PaginatedResponse<T>,
  allPages: PaginatedResponse<T>[],
  requestedPageSize?: number,
): number | undefined {
  const meta = lastPage?.pagination ?? lastPage;
  const results = lastPage?.results ?? [];
  if (results.length === 0) return undefined;

  // Prefer the size we asked for - backend meta.page_size is sometimes wrong
  // and would skip the short-page stop (e.g. meta says 2 while we got 10).
  const pageSize =
    typeof requestedPageSize === "number"
      ? requestedPageSize
      : typeof meta?.page_size === "number"
        ? meta.page_size
        : undefined;
  if (pageSize != null && results.length < pageSize) return undefined;

  const loaded = allPages.reduce(
    (n, page) => n + (page?.results?.length ?? 0),
    0,
  );
  const count = meta?.count;
  if (typeof count === "number" && loaded >= count) return undefined;

  const currentPage = meta?.current_page;
  const totalPages = meta?.total_pages;
  if (typeof currentPage === "number" && typeof totalPages === "number") {
    return currentPage < totalPages ? currentPage + 1 : undefined;
  }

  return meta?.next ? allPages.length + 1 : undefined;
}
