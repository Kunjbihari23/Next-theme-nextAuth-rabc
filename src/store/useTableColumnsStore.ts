import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { VisibilityState } from "@tanstack/react-table";
import {
  ALWAYS_LOCKED_COLUMN_IDS,
  TABLE_COLUMN_CONFIG,
  type TableColumnConfig,
  type TableColumnKey,
} from "@/constants/table-columns";
import { TABLE_COLUMNS_STORE_KEY } from "@/utils/constants";

interface TableColumnsState {
  /**
   * Hidden column ids per table, saved in this browser. A table with no
   * entry uses its `defaultHidden` list.
   */
  hidden: Partial<Record<TableColumnKey, string[]>>;
  setColumnVisible: (
    table: TableColumnKey,
    columnId: string,
    visible: boolean,
  ) => void;
  /** Back to the table's default columns. */
  reset: (table: TableColumnKey) => void;
}

const getConfig = (table: TableColumnKey): TableColumnConfig =>
  TABLE_COLUMN_CONFIG[table];

export const isLockedColumn = (table: TableColumnKey, columnId: string) =>
  ALWAYS_LOCKED_COLUMN_IDS.includes(columnId) ||
  getConfig(table).locked.includes(columnId);

export const resolveHiddenColumns = (
  table: TableColumnKey,
  saved: string[] | undefined,
) =>
  (saved ?? getConfig(table).defaultHidden ?? []).filter(
    (id) => !isLockedColumn(table, id),
  );

export const useTableColumnsStore = create<TableColumnsState>()(
  persist(
    (set, get) => ({
      hidden: {},

      setColumnVisible: (table, columnId, visible) => {
        if (isLockedColumn(table, columnId)) return;
        const current = resolveHiddenColumns(table, get().hidden[table]);
        const next = visible
          ? current.filter((id) => id !== columnId)
          : [...new Set([...current, columnId])];
        set((state) => ({ hidden: { ...state.hidden, [table]: next } }));
      },

      reset: (table) => {
        set((state) => {
          const rest = { ...state.hidden };
          delete rest[table];
          return { hidden: rest };
        });
      },
    }),
    {
      name: TABLE_COLUMNS_STORE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ hidden: state.hidden }),
    },
  ),
);

/** Hidden column ids for this table. */
export function useHiddenColumns(table: TableColumnKey) {
  const saved = useTableColumnsStore((state) => state.hidden[table]);
  return resolveHiddenColumns(table, saved);
}

/** `GlobalTable` `columnVisibility` for this table. */
export function useTableColumnVisibility(
  table: TableColumnKey,
): VisibilityState {
  return Object.fromEntries(useHiddenColumns(table).map((id) => [id, false]));
}
