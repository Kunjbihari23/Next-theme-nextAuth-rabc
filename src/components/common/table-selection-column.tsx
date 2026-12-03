"use client";

/* Hallmark · component: checkbox · genre: modern-minimal · theme: app-tokens
 * states: default · hover · focus · active · disabled · loading · error · success
 * contrast: pass (46–50)
 */

import type { ReactNode } from "react";
import type { ColumnDef, Row, Table } from "@tanstack/react-table";
import type { RowSelectionState } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { CustomToolTip } from "@/components/custom/CustomToolTip";

export const TABLE_SELECT_COLUMN_ID = "select";

export const TABLE_SELECT_COLUMN_CLASS =
  "w-11 min-w-11 max-w-11 px-0 pl-3 pr-0 text-center sm:pl-4 sm:pr-0";

const tableCheckboxClass =
  "size-4 shrink-0 translate-y-0 rounded-xs border border-foreground/40 bg-transparent shadow-none hover:border-primary/70 hover:bg-primary/10 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground";

type SelectionColumnLabels = {
  selectAllLabel: string;
  selectRowLabel: string;
  cannotSelectLabel: string;
};

type SelectionColumnOptions<TData> = SelectionColumnLabels & {
  /** Header checkbox = entire role when true. */
  selectAllMatching: boolean;
  allowSelectAllMatching?: boolean;
  hasListRows: boolean;
  onSelectAllMatchingChange: (value: boolean) => void;
  getCannotSelectLabel?: (row: TData) => string | undefined;
};

function getPageSelectionState<TData>(
  table: Table<TData>,
): boolean | "indeterminate" {
  const selectable = table
    .getRowModel()
    .rows.filter((row) => row.getCanSelect());
  const selectedCount = selectable.filter((row) => row.getIsSelected()).length;
  if (selectable.length === 0 || selectedCount === 0) return false;
  if (selectedCount === selectable.length) return true;
  return "indeterminate";
}

function pageSelectionExcept<TData>(
  table: Table<TData>,
  exceptRowId: string,
): RowSelectionState {
  const next: RowSelectionState = {};
  for (const row of table.getRowModel().rows) {
    if (row.getCanSelect() && row.id !== exceptRowId) {
      next[row.id] = true;
    }
  }
  return next;
}

function isRowChecked<TData>(
  row: Row<TData>,
  selectAllMatching: boolean,
): boolean {
  if (!row.getCanSelect()) return false;
  return selectAllMatching || row.getIsSelected();
}

function SelectionHitArea({
  children,
  disabled,
}: {
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <span
      className={
        disabled
          ? "inline-flex h-9 w-full touch-manipulation cursor-not-allowed items-center justify-center"
          : "inline-flex h-9 w-full touch-manipulation cursor-pointer items-center justify-center"
      }
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
    >
      {children}
    </span>
  );
}

export function createSelectionColumn<TData>(
  options: SelectionColumnOptions<TData>,
): ColumnDef<TData> {
  const {
    selectAllMatching,
    allowSelectAllMatching = true,
    hasListRows,
    onSelectAllMatchingChange,
    getCannotSelectLabel,
    ...labels
  } = options;

  return {
    id: TABLE_SELECT_COLUMN_ID,
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
    meta: { className: TABLE_SELECT_COLUMN_CLASS },
    header: ({ table }) => {
      const checked = allowSelectAllMatching
        ? selectAllMatching
          ? true
          : getPageSelectionState(table)
        : getPageSelectionState(table);

      return (
        <SelectionHitArea disabled={!hasListRows}>
          <Checkbox
            aria-label={labels.selectAllLabel}
            disabled={!hasListRows}
            checked={checked}
            className={tableCheckboxClass}
            onCheckedChange={(value) => {
              if (!allowSelectAllMatching) {
                onSelectAllMatchingChange(false);
                table.toggleAllPageRowsSelected(value === true);
                return;
              }
              onSelectAllMatchingChange(value === true);
              table.resetRowSelection();
            }}
          />
        </SelectionHitArea>
      );
    },
    cell: ({ row, table }) => {
      const canSelect = row.getCanSelect();
      const checkbox = (
        <Checkbox
          aria-label={labels.selectRowLabel}
          disabled={!canSelect}
          checked={isRowChecked(row, selectAllMatching)}
          className={tableCheckboxClass}
          onCheckedChange={(value) => {
            if (selectAllMatching) {
              onSelectAllMatchingChange(false);
              if (value !== true) {
                table.setRowSelection(pageSelectionExcept(table, row.id));
              }
              return;
            }
            row.toggleSelected(value === true);
          }}
        />
      );

      if (!canSelect) {
        return (
          <SelectionHitArea disabled>
            <CustomToolTip
              content={
                getCannotSelectLabel?.(row.original) ?? labels.cannotSelectLabel
              }
              side="right"
            >
              <span className="inline-flex">{checkbox}</span>
            </CustomToolTip>
          </SelectionHitArea>
        );
      }

      return <SelectionHitArea>{checkbox}</SelectionHitArea>;
    },
  };
}
