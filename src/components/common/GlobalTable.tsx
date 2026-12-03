"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ColumnFiltersState,
  OnChangeFn,
  PaginationState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type RowSelectionState,
  type Updater,
} from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";
import Loader from "@/components/ui/Loader";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTranslations } from "next-intl";
import { GlobalTableProps } from "@/components/custom/types";
import { TablePagination } from "./TablePagination";
import { TableBulkActionBar } from "./TableBulkActionBar";
import {
  TABLE_SELECT_COLUMN_ID,
  createSelectionColumn,
} from "./table-selection-column";

const tableSurfaceBg = "bg-card";

const stickyActionHeadClass = `sticky -right-[0.1px] z-30 w-[1%] whitespace-nowrap border-l border-border/40 ${tableSurfaceBg} px-3 shadow-[-8px_0_12px_-12px_rgba(0,0,0,0.35)] sm:px-4`;

/** Opaque hover fills - sticky must stay solid so scrolled text does not bleed through. */
const stickyActionCellClass = `sticky -right-[0.1px] z-20 w-[1%] whitespace-nowrap isolate border-l border-border/40 ${tableSurfaceBg} px-3 shadow-[-8px_0_12px_-12px_rgba(0,0,0,0.35)] group-hover:bg-muted sm:px-4 dark:group-hover:bg-muted`;

const stickySelectHeadClass = `sticky left-0 z-[21] w-11 min-w-11 max-w-11 border-r-0 ${tableSurfaceBg} px-0 pl-3 pr-0 shadow-[8px_0_12px_-12px_rgba(0,0,0,0.35)] sm:pl-4 sm:pr-0 *:[[role=checkbox]]:translate-y-0`;

/** Compact (in-card) table: header band and sticky cells blend with the card. */
const compactHeadBg =
  "bg-[color-mix(in_oklab,var(--muted)_45%,var(--card))] dark:bg-[color-mix(in_oklab,var(--muted)_45%,var(--card))]";
const compactRowHover =
  "hover:bg-[color-mix(in_oklab,var(--muted)_60%,var(--card))] dark:hover:bg-[color-mix(in_oklab,var(--muted)_60%,var(--card))]";
const compactStickyCell =
  "border-l-0 bg-card shadow-none dark:bg-card group-hover:bg-[color-mix(in_oklab,var(--muted)_60%,var(--card))] dark:group-hover:bg-[color-mix(in_oklab,var(--muted)_60%,var(--card))]";

const stickySelectCellClass = `sticky left-0 z-20 w-11 min-w-11 max-w-11 isolate border-r-0 ${tableSurfaceBg} px-0 pl-3 pr-0 shadow-[8px_0_12px_-12px_rgba(0,0,0,0.35)] group-hover:bg-muted sm:pl-4 sm:pr-0 dark:group-hover:bg-muted *:[[role=checkbox]]:translate-y-0`;

export function GlobalTable<TData>({
  data,
  columns,
  totalCount,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  isPaginationEnabled = true,
  loading = false,
  isRefreshing = false,
  actionsFixed = false,
  enableRowSelection = false,
  getRowId,
  selectionResetKey,
  allowSelectAllMatching = true,
  selectAllMatchingKind = "role",
  getCannotSelectLabel,
  rowSelection: externalRowSelection,
  onRowSelectionChange: externalOnRowSelectionChange,
  bulkActions,
  showBorder = true,
  compact = false,
  maxHeight = "360px",
  getRowClassName,
  onRowClick,
  sorting: externalSorting,
  onSortingChange: externalOnSortingChange,
  manualSorting = false,
  columnVisibility: externalColumnVisibility,
}: Readonly<GlobalTableProps<TData>>) {
  const t = useTranslations("GlobalTable");
  const [internalRowSelection, setInternalRowSelection] =
    useState<RowSelectionState>({});
  const [selectAllMatching, setSelectAllMatching] = useState(false);
  const selectAllMatchingRef = useRef(selectAllMatching);
  selectAllMatchingRef.current = selectAllMatching;
  const [internalColumnVisibility, setInternalColumnVisibility] =
    useState<VisibilityState>({});
  const columnVisibility = externalColumnVisibility ?? internalColumnVisibility;
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [internalSorting, setInternalSorting] = useState<SortingState>([]);

  const sorting = externalSorting ?? internalSorting;
  const setSorting: OnChangeFn<SortingState> = (updaterOrValue) => {
    const next =
      typeof updaterOrValue === "function"
        ? updaterOrValue(sorting)
        : updaterOrValue;
    if (externalOnSortingChange) {
      externalOnSortingChange(next);
    } else {
      setInternalSorting(next);
    }
  };

  const selectionEnabled =
    typeof enableRowSelection === "function" || enableRowSelection === true;

  // Use external row selection if provided, otherwise use internal state
  const rowSelection = externalRowSelection ?? internalRowSelection;
  const setRowSelection = externalOnRowSelectionChange
    ? (updater: Updater<RowSelectionState>) => {
        const newValue =
          typeof updater === "function" ? updater(rowSelection) : updater;
        externalOnRowSelectionChange(newValue);
      }
    : setInternalRowSelection;

  useEffect(() => {
    if (externalRowSelection) return;
    setInternalRowSelection({});
    setSelectAllMatching(false);
  }, [pageSize, selectionResetKey, externalRowSelection]);

  useEffect(() => {
    if (externalRowSelection || selectAllMatchingRef.current) return;
    setInternalRowSelection({});
  }, [currentPage, externalRowSelection]);

  const resolvedColumns = useMemo(() => {
    if (!selectionEnabled) return columns;
    return [
      createSelectionColumn<TData>({
        selectAllLabel: allowSelectAllMatching
          ? t("selectAll")
          : t("selectPage"),
        selectRowLabel: t("selectRow"),
        cannotSelectLabel: t("cannotSelectRow"),
        getCannotSelectLabel,
        selectAllMatching,
        allowSelectAllMatching,
        hasListRows: (totalCount ?? 0) > 0,
        onSelectAllMatchingChange: setSelectAllMatching,
      }),
      ...columns,
    ];
  }, [
    allowSelectAllMatching,
    columns,
    getCannotSelectLabel,
    selectAllMatching,
    selectionEnabled,
    t,
    totalCount,
  ]);

  const pagination: PaginationState = {
    pageIndex: currentPage > 0 ? currentPage - 1 : 0,
    pageSize,
  };

  const pageCount = pageSize > 0 ? Math.ceil((totalCount ?? 0) / pageSize) : 0;

  const showInitialLoader = loading && data.length === 0;
  const showRefreshingOverlay = isRefreshing && data.length > 0;

  const table = useReactTable({
    data,
    columns: resolvedColumns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    enableRowSelection: selectionEnabled
      ? typeof enableRowSelection === "function"
        ? (row) => enableRowSelection(row.original)
        : true
      : false,
    getRowId: getRowId
      ? (originalRow, index) => getRowId(originalRow, index)
      : undefined,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setInternalColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    manualPagination: true,
    manualSorting: manualSorting,
    enableSortingRemoval: true,
    pageCount: pageCount,
  });

  // Pin the column defined last (actions), not whichever column is last on
  // screen - otherwise hiding columns could pin a data column to the edge.
  const stickyActionColumnId = actionsFixed
    ? table.getAllLeafColumns().at(-1)?.id
    : undefined;

  // Table cells ignore max-width, so leftover space goes to the only
  // fixed-width column (the checkbox). Once columns are hidden, let the last
  // visible data column take the slack instead.
  const fillColumnId = Object.values(columnVisibility).includes(false)
    ? table
        .getVisibleLeafColumns()
        .filter(
          (column) =>
            column.id !== TABLE_SELECT_COLUMN_ID &&
            column.id !== stickyActionColumnId,
        )
        .at(-1)?.id
    : undefined;

  const showEmptyState =
    !showInitialLoader && table.getRowModel().rows.length === 0;

  const selectedIds = selectAllMatching
    ? []
    : Object.keys(rowSelection).filter((id) => rowSelection[id]);
  const selectedRows = selectAllMatching
    ? []
    : table.getSelectedRowModel().rows.map((row) => row.original);
  const selectedCount = selectAllMatching
    ? (totalCount ?? 0)
    : selectedIds.length;
  const selectionScope = selectAllMatching ? "all" : "selected";
  const clearSelection = () => {
    setSelectAllMatching(false);
    setRowSelection({});
  };

  return (
    <>
      {selectionEnabled && selectedCount > 0 ? (
        <TableBulkActionBar
          selectedCount={selectedCount}
          selectAllMatching={selectAllMatching}
          selectAllMatchingKind={selectAllMatchingKind}
          onClear={clearSelection}
        >
          {bulkActions?.({
            selectedRows,
            selectedIds,
            selectionScope,
            selectedCount,
            clearSelection,
          })}
        </TableBulkActionBar>
      ) : null}
      <div
        className={cn(
          "relative w-full rounded-2xl bg-card",
          showBorder && "border border-border",
          compact && "rounded-none bg-transparent dark:bg-transparent",
          showInitialLoader && "min-h-60",
        )}
        style={{
          ...(showInitialLoader && maxHeight
            ? { minHeight: `max(15rem, ${maxHeight})` }
            : {}),
        }}
      >
        {showInitialLoader ? (
          <div
            className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-background/60 backdrop-blur-[1px] transition-opacity duration-200"
            aria-busy="true"
            aria-live="polite"
          >
            <Loader variant="inline" size="md" message={t("loading")} />
          </div>
        ) : null}
        {showRefreshingOverlay ? (
          <div
            className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-background/45 backdrop-blur-[2px] transition-opacity duration-200"
            aria-busy="true"
            aria-live="polite"
          >
            <Loader variant="inline" size="sm" message={t("loading")} />
          </div>
        ) : null}
        {showEmptyState ? (
          <div
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-4 text-center text-sm text-muted-foreground"
            role="status"
          >
            {t("noResults")}
          </div>
        ) : null}
        <div
          className={cn(
            "w-full overflow-x-auto overflow-y-auto",
            compact ? "rounded-none" : "rounded-2xl",
          )}
          style={maxHeight ? { maxHeight } : undefined}
        >
          <Table
            containerClassName="overflow-visible"
            className={cn(
              (showInitialLoader || showRefreshingOverlay) &&
                "pointer-events-none opacity-60 transition-opacity duration-200",
            )}
          >
            <TableHeader>
              {table?.getHeaderGroups()?.map((headerGroup) => (
                <TableRow
                  key={headerGroup?.id}
                  className={cn(
                    "border-b border-border/80 hover:bg-transparent",
                    "bg-transparent",
                  )}
                >
                  {headerGroup?.headers?.map((header) => (
                    <TableHead
                      key={header?.id}
                      colSpan={header?.colSpan}
                      className={cn(
                        compact
                          ? "px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground sm:px-5"
                          : "px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground sm:px-5",
                        maxHeight &&
                          `sticky top-0 z-20 ${tableSurfaceBg} shadow-[0_1px_0_0] shadow-border/60 dark:shadow-border/40`,
                        header.column.columnDef.meta?.className,
                        header.column.id === fillColumnId && "w-auto",
                        header.column.id === TABLE_SELECT_COLUMN_ID
                          ? stickySelectHeadClass
                          : undefined,
                        header.column.id === stickyActionColumnId
                          ? stickyActionHeadClass
                          : undefined,
                        compact && cn(compactHeadBg, "border-l-0 shadow-none"),
                      )}
                    >
                      {header?.isPlaceholder ? null : header.column.columnDef
                          .meta?.sort ? (
                        <div
                          className={cn(
                            "flex items-center gap-2 cursor-pointer select-none transition-colors hover:text-primary",
                            header.column.getIsSorted() && "text-primary",
                          )}
                          onClick={() =>
                            header.column.toggleSorting(undefined, false)
                          }
                        >
                          {flexRender(
                            header?.column?.columnDef?.header,
                            header?.getContext(),
                          )}
                          {{
                            asc: <ArrowUp className="h-4 w-4" />,
                            desc: <ArrowDown className="h-4 w-4" />,
                          }[header.column.getIsSorted() as string] ?? (
                            <ArrowUpDown className="h-4 w-4 opacity-50" />
                          )}
                        </div>
                      ) : (
                        flexRender(
                          header?.column?.columnDef?.header,
                          header?.getContext(),
                        )
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {showInitialLoader ? (
                <TableRow aria-hidden>
                  <TableCell
                    colSpan={Math.max(table.getVisibleLeafColumns().length, 1)}
                    className="p-0"
                  />
                </TableRow>
              ) : table?.getRowModel()?.rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row?.id}
                    data-state={
                      (selectAllMatching
                        ? row.getCanSelect()
                        : row.getIsSelected()) && "selected"
                    }
                    className={cn(
                      "group border-b border-border/60 transition-colors hover:bg-muted/60 data-[state=selected]:bg-transparent dark:hover:bg-muted/40 dark:data-[state=selected]:bg-transparent",
                      compact && compactRowHover,
                      onRowClick && "cursor-pointer",
                      getRowClassName?.(row.original),
                    )}
                    onClick={() => onRowClick?.(row.original)}
                  >
                    {row?.getVisibleCells()?.map((cell) => (
                      <TableCell
                        key={cell?.id}
                        className={cn(
                          "min-w-0 overflow-hidden px-3 py-2 align-middle sm:px-5",
                          compact && "py-3 text-xs",
                          cell?.column?.columnDef?.meta?.className,
                          cell.column.id === fillColumnId && "w-auto",
                          cell.column.id === TABLE_SELECT_COLUMN_ID
                            ? cn(stickySelectCellClass, "overflow-visible")
                            : undefined,
                          cell.column.id === stickyActionColumnId
                            ? cn(
                                stickyActionCellClass,
                                "overflow-visible whitespace-nowrap",
                              )
                            : undefined,
                          compact &&
                            (cell.column.id === stickyActionColumnId ||
                              cell.column.id === TABLE_SELECT_COLUMN_ID) &&
                            compactStickyCell,
                        )}
                        onClick={
                          cell.column.id === TABLE_SELECT_COLUMN_ID
                            ? (event) => event.stopPropagation()
                            : undefined
                        }
                      >
                        {cell.column.id === stickyActionColumnId ? (
                          <div className="relative flex items-center gap-2">
                            {flexRender(
                              cell?.column?.columnDef?.cell,
                              cell?.getContext(),
                            )}
                          </div>
                        ) : (
                          flexRender(
                            cell?.column?.columnDef?.cell,
                            cell?.getContext(),
                          )
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow aria-hidden>
                  <TableCell
                    colSpan={Math.max(table.getVisibleLeafColumns().length, 1)}
                    className="h-28 p-0"
                  />
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {isPaginationEnabled && (totalCount ?? 0) > 0 ? (
        // Compact tables sit edge to edge in a card: give the footer the
        // card's own padding and a divider instead of touching the edges.
        <div
          className={
            compact
              ? "border-t border-border/60 px-4 py-3 sm:px-5 [&>div]:pt-0"
              : undefined
          }
        >
          <TablePagination
            totalCount={totalCount ?? 0}
            currentPage={currentPage}
            pageSize={pageSize}
            pageCount={pageCount}
            loading={loading}
            isRefreshing={isRefreshing}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
          />
        </div>
      ) : null}
    </>
  );
}
