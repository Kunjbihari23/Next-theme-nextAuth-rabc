import { TABLE_SELECT_COLUMN_ID } from "@/components/common/table-selection-column";

/**
 * Column ids that no table lists in Customize Columns: the row checkbox and
 * the actions column from `createActionsColumn`. The actions column also
 * carries the sticky `actionsFixed` styling, so it must stay visible.
 */
export const ALWAYS_LOCKED_COLUMN_IDS = [TABLE_SELECT_COLUMN_ID, "actions"];

export interface TableColumnConfig {
  /** Always shown and left out of the menu (e.g. the name column). */
  locked: readonly string[];
  /** Hidden until the user turns them on. */
  defaultHidden?: readonly string[];
}

/**
 * One entry per table that offers Customize Columns. The key is also the
 * preference key in `useTableColumnsStore`, so never rename one.
 */
export const TABLE_COLUMN_CONFIG = {
  users: { locked: ["name"], defaultHidden: ["createdAt"] },
} satisfies Record<string, TableColumnConfig>;

export type TableColumnKey = keyof typeof TABLE_COLUMN_CONFIG;
