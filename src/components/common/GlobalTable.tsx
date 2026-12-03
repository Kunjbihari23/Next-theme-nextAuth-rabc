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

const tableSurfaceBg = "bg-(--surface-solid)";
// Selected rows: opaque brand tint (9%, 13% on hover) on the row AND its
// sticky cells, so the checkbox and actions columns match the row.

const stickyActionHeadClass = `sticky -right-[0.1px] z-30 w-[1%] whitespace-nowrap bg-[color-mix(in_oklab,var(--muted)_40%,var(--surface-solid))] px-3 sm:px-4`;

/** Opaque hover fills - sticky must stay solid so scrolled text does not bleed through. */
const stickyActionCellClass = `sticky -right-[0.1px] z-20 w-[1%] whitespace-nowrap isolate ${tableSurfaceBg} px-3 group-hover:bg-[color-mix(in_oklab,var(--muted)_50%,var(--surface-solid))] group-data-[state=selected]:bg-[color-mix(in_oklab,var(--brand)_9%,var(--surface-solid))] group-data-[state=selected]:group-hover:bg-[color-mix(in_oklab,var(--brand)_13%,var(--surface-solid))] sm:px-4`;

const stickySelectHeadClass = `sticky left-0 z-[21] w-11 min-w-11 max-w-11 border-r-0 bg-[color-mix(in_oklab,var(--muted)_40%,var(--surface-solid))] px-0 pl-3 pr-0 sm:pl-4 sm:pr-0 *:[[role=checkbox]]:translate-y-0`;

/** Compact (in-card) table: header band and sticky cells blend with the card. */
const compactHeadBg =
  "bg-[color-mix(in_oklab,var(--muted)_45%,var(--surface-solid))] dark:bg-[color-mix(in_oklab,var(--muted)_45%,var(--surface-solid))]";
const compactRowHover =
  "hover:bg-[color-mix(in_oklab,var(--muted)_60%,var(--surface-solid))] dark:hover:bg-[color-mix(in_oklab,var(--muted)_60%,var(--surface-solid))]";
const compactStickyCell =
  "border-l-0 bg-(--surface-solid) shadow-none dark:bg-(--surface-solid) group-hover:bg-[color-mix(in_oklab,var(--muted)_60%,var(--surface-solid))] dark:group-hover:bg-[color-mix(in_oklab,var(--muted)_60%,var(--surface-solid))]";

const stickySelectCellClass = `sticky left-0 z-20 w-11 min-w-11 max-w-11 isolate border-r-0 ${tableSurfaceBg} px-0 pl-3 pr-0 group-hover:bg-[color-mix(in_oklab,var(--muted)_50%,var(--surface-solid))] group-data-[state=selected]:bg-[color-mix(in_oklab,var(--brand)_9%,var(--surface-solid))] group-data-[state=selected]:group-hover:bg-[color-mix(in_oklab,var(--brand)_13%,var(--surface-solid))] group-data-[state=selected]:shadow-[inset_3px_0_0_var(--brand)] sm:pl-4 sm:pr-0 *:[[role=checkbox]]:translate-y-0`;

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
          "w-full overflow-hidden rounded-2xl",
          showBorder ? "panel-surface rounded-3xl" : "bg-(--surface-solid)",
          compact &&
            "rounded-none border-0 bg-transparent shadow-none dark:bg-transparent",
        )}
      >
        <div
          className={cn("relative w-full", showInitialLoader && "min-h-60")}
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
            className={cn("w-full overflow-x-auto overflow-y-auto")}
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
                      "border-b border-border/70 hover:bg-transparent",
                      "bg-[color-mix(in_oklab,var(--muted)_40%,var(--surface-solid))]",
                    )}
                  >
                    {headerGroup?.headers?.map((header) => (
                      <TableHead
                        key={header?.id}
                        colSpan={header?.colSpan}
                        className={cn(
                          "h-11 px-3 text-xs font-medium text-muted-foreground sm:px-5",
                          maxHeight &&
                            "sticky top-0 z-20 bg-[color-mix(in_oklab,var(--muted)_40%,var(--surface-solid))] shadow-[0_1px_0_0] shadow-border/60",
                          header.column.columnDef.meta?.className,
                          header.column.id === fillColumnId && "w-auto",
                          header.column.id === TABLE_SELECT_COLUMN_ID
                            ? stickySelectHeadClass
                            : undefined,
                          header.column.id === stickyActionColumnId
                            ? stickyActionHeadClass
                            : undefined,
                          compact &&
                            cn(compactHeadBg, "border-l-0 shadow-none"),
                        )}
                      >
                        {header?.isPlaceholder ? null : header.column.columnDef
                            .meta?.sort ||
                          header.column.columnDef.enableSorting === true ? (
                          <button
                            type="button"
                            className={cn(
                              "-mx-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1 select-none transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
                              header.column.getIsSorted() &&
                                "text-primary hover:text-primary",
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
                              asc: <ArrowUp className="size-3.5" />,
                              desc: <ArrowDown className="size-3.5" />,
                            }[header.column.getIsSorted() as string] ?? (
                              <ArrowUpDown className="size-3.5 opacity-40" />
                            )}
                          </button>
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
                      colSpan={Math.max(
                        table.getVisibleLeafColumns().length,
                        1,
                      )}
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
                        "group border-b border-border/50 transition-colors last:border-b-0 hover:bg-[color-mix(in_oklab,var(--muted)_50%,var(--surface-solid))] data-[state=selected]:bg-[color-mix(in_oklab,var(--brand)_9%,var(--surface-solid))] data-[state=selected]:hover:bg-[color-mix(in_oklab,var(--brand)_13%,var(--surface-solid))]",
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
                            "min-w-0 overflow-hidden px-3 py-2.5 align-middle sm:px-5",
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
                      colSpan={Math.max(
                        table.getVisibleLeafColumns().length,
                        1,
                      )}
                      className="h-28 p-0"
                    />
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {isPaginationEnabled && (totalCount ?? 0) > 0 ? (
          // Card footer: divider + the card's own padding.
          <div className="border-t border-border/60 px-4 py-2.5 sm:px-5 [&>div]:pt-0">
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
      </div>
    </>
  );
}
