/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DoubleArrowLeftIcon,
  DoubleArrowRightIcon,
} from "@radix-ui/react-icons";
import {
  ColumnDef,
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
} from "@tanstack/react-table";
import { Skeleton } from "@/components/ui/skeleton";
import { GlobalTableSortHeader } from "@/components/common/GlobalTableSortHeader";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData, TValue> {
    className?: string;
    filterable?: boolean;
    sort?: boolean;
    sortKey?: string;
  }
}

interface GlobalTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData>[];
  totalCount: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  isPaginationEnabled?: boolean;
  loading?: boolean;
  actionsFixed?: boolean;
  rowSelection?: Record<string, boolean>;
  onRowSelectionChange?: (rowSelection: Record<string, boolean>) => void;
  showBorder?: boolean;
  maxHeight?: string;
  wrapperClassName?: string;
  getRowClassName?: (row: TData) => string;
  onRowClick?: (row: TData) => void;
  sorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  manualSorting?: boolean;
}

// declare module '@tanstack/react-table' {
//   interface ColumnMeta<TData, TValue> {
//     className?: string // We can pass a className for custom styling
//   }
// }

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
  actionsFixed = false,
  rowSelection: externalRowSelection,
  onRowSelectionChange: externalOnRowSelectionChange,
  showBorder = true,
  maxHeight = "360px",
  wrapperClassName,
  getRowClassName,
  onRowClick,
  sorting: externalSorting,
  onSortingChange: externalOnSortingChange,
  manualSorting = false,
}: Readonly<GlobalTableProps<TData>>) {
  const [internalRowSelection, setInternalRowSelection] = useState({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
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

  // Use external row selection if provided, otherwise use internal state
  const rowSelection = externalRowSelection ?? internalRowSelection;
  const setRowSelection = externalOnRowSelectionChange
    ? (updater: any) => {
        const newValue =
          typeof updater === "function" ? updater(rowSelection) : updater;
        externalOnRowSelectionChange(newValue);
      }
    : setInternalRowSelection;

  const pagination: PaginationState = {
    pageIndex: currentPage > 0 ? currentPage - 1 : 0,
    pageSize,
  };

  const pageCount = pageSize > 0 ? Math.ceil((totalCount ?? 0) / pageSize) : 0;
  const hasScrollContainer = Boolean(maxHeight || wrapperClassName);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    manualPagination: true,
    manualSorting: manualSorting,
    enableSortingRemoval: true,
    enableMultiSort: false,
    pageCount: pageCount,
  });

  return (
    <>
      <div
        className={cn(
          "overflow-x-auto overscroll-x-contain",
          showBorder && "rounded-md border border-gray-200 dark:border-border",
          wrapperClassName,
        )}
        style={maxHeight ? { maxHeight } : undefined}
      >
        <Table
          className="min-w-[640px] sm:min-w-[720px] lg:min-w-full"
          containerClassName={cn(hasScrollContainer && "overflow-visible")}
        >
          <TableHeader>
            {table?.getHeaderGroups()?.map((headerGroup) => (
              <TableRow
                key={headerGroup?.id}
                className="border-b hover:bg-gray-50 dark:border-border dark:hover:bg-border/50"
              >
                {headerGroup?.headers?.map((header, headerIdx) => (
                  <TableHead
                    key={header?.id}
                    colSpan={header?.colSpan}
                    className={cn(
                      "px-4 py-3 font-semibold text-gray-700 dark:text-gray-200",
                      hasScrollContainer &&
                        "sticky top-0 z-20 bg-card shadow-[0_1px_0_0_rgba(0,0,0,0.1)] dark:shadow-[0_1px_0_0_rgba(255,255,255,0.1)]",
                      header.column.columnDef.meta?.className,
                      actionsFixed &&
                        headerIdx === headerGroup.headers.length - 1
                        ? "sticky right-0 w-fit z-30 bg-card shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.1)]"
                        : undefined,
                    )}
                  >
                    {header?.isPlaceholder ? null : header.column.columnDef.meta
                        ?.sort ? (
                      <GlobalTableSortHeader
                        label={flexRender(
                          header?.column?.columnDef?.header,
                          header?.getContext(),
                        )}
                        sortOrder={
                          header.column.getIsSorted() === "asc"
                            ? "ASC"
                            : header.column.getIsSorted() === "desc"
                              ? "DESC"
                              : null
                        }
                        onSortClick={() => {
                          const current = header.column.getIsSorted();
                          if (!current) {
                            header.column.toggleSorting(false, false);
                          } else if (current === "asc") {
                            header.column.toggleSorting(true, false);
                          } else {
                            header.column.clearSorting();
                          }
                        }}
                        disabled={!header.column.getCanSort()}
                      />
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
            {loading ? (
              Array.from({ length: 5 }).map((_, rowIndex) => (
                <TableRow key={rowIndex}>
                  {columns.map((_, colIndex) => (
                    <TableCell key={colIndex} className="px-4 py-3">
                      <Skeleton className="h-6 w-full rounded-md" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table?.getRowModel()?.rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row?.id}
                  data-state={row?.getIsSelected() && "selected"}
                  className={cn(
                    "border-b border-gray-200 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800/50",
                    onRowClick && "cursor-pointer",
                    getRowClassName?.(row.original),
                  )}
                  onClick={() => onRowClick?.(row.original)}
                >
                  {row?.getVisibleCells()?.map((cell, cellIdx, arr) => (
                    <TableCell
                      key={cell?.id}
                      className={cn(
                        `px-4 py-3 ${
                          cell?.column?.columnDef?.meta?.className ?? ""
                        }`,
                        actionsFixed && cellIdx === arr.length - 1
                          ? "sticky right-0 z-10 bg-card shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.1)]"
                          : undefined,
                      )}
                    >
                      {flexRender(
                        cell?.column?.columnDef?.cell,
                        cell?.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns?.length ?? 1}
                  className="h-24 text-center text-gray-500 dark:text-gray-400"
                >
                  No results found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {isPaginationEnabled && (totalCount ?? 0) > 0 && (
        <div
          className={cn(
            "flex flex-col items-stretch justify-between gap-3 py-3 sm:gap-4 sm:py-4 lg:flex-row lg:items-center pb-4 sm:pb-6",
            !showBorder && "px-4",
          )}
        >
          {/* Left: Result Count */}
          <div className="text-center text-sm text-muted-foreground sm:text-left lg:order-1">
            Total{" "}
            <span className="font-semibold text-foreground">
              {totalCount}
            </span>{" "}
          </div>

          {/* Right: Controls */}
          <div className="flex w-full flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-6 lg:order-2 lg:w-auto lg:justify-end">
            {/* Rows per page selector */}
            <div className="flex w-full items-center justify-center gap-2 sm:w-auto sm:justify-start">
              <p className="text-sm font-medium whitespace-nowrap">
                Rows per page
              </p>
              <Select
                value={String(pageSize)}
                onValueChange={(value) => onPageSizeChange(Number(value))}
                disabled={loading}
              >
                <SelectTrigger className="h-9 w-[70px] bg-background border-border">
                  <SelectValue placeholder={pageSize} />
                </SelectTrigger>
                <SelectContent side="top">
                  {[10, 20, 30, 40, 50].map((pageSizeOption) => (
                    <SelectItem
                      key={pageSizeOption}
                      value={String(pageSizeOption)}
                    >
                      {pageSizeOption}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Page status and Navigation */}
            <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-4">
              <div className="text-sm font-medium whitespace-nowrap">
                Page <span className="text-foreground">{currentPage}</span> of{" "}
                <span className="text-foreground">{pageCount}</span>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => onPageChange(1)}
                  disabled={currentPage === 1 || loading}
                  className="h-9 w-9 border-border bg-background"
                >
                  <DoubleArrowLeftIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => onPageChange(currentPage - 1)}
                  disabled={currentPage === 1 || loading}
                  className="h-9 w-9 border-border bg-background"
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => onPageChange(currentPage + 1)}
                  disabled={currentPage >= pageCount || loading}
                  className="h-9 w-9 border-border bg-background"
                >
                  <ChevronRightIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => onPageChange(pageCount)}
                  disabled={currentPage >= pageCount || loading}
                  className="h-9 w-9 border-border bg-background"
                >
                  <DoubleArrowRightIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
