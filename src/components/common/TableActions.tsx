"use client";

import type { ReactNode } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Edit2, Eye, Trash2 } from "lucide-react";
import CustomButton from "@/components/custom/CustomButton";
import { CustomToolTip } from "@/components/custom/CustomToolTip";
import type { ButtonProps } from "@/components/ui/button";

export const TABLE_ACTIONS_COLUMN_CLASS = "w-[1%] whitespace-nowrap";

export type TableActionButtonVariant = NonNullable<ButtonProps["variant"]>;

/** Semantic table-action colors - same tokens as CustomButton view/edit/delete/pdf/archive. */
const TABLE_ACTION_VARIANT_BY_KEY: Record<string, TableActionButtonVariant> = {
  view: "view",
  preview: "view",
  open: "view",
  details: "view",
  review: "view",
  edit: "edit",
  allocate: "edit",
  replace: "edit",
  delete: "delete",
  remove: "delete",
  cancel: "delete",
  "permanent-delete": "delete",
  deactivate: "delete",
  archive: "archive",
  ready: "pdf",
  publish: "pdf",
  complete: "pdf",
  "start-in-progress": "pdf",
  unarchive: "pdf",
  reactivate: "pdf",
  download: "pdf",
  export: "pdf",
  pdf: "pdf",
  upload: "pdf",
};

export function resolveTableActionVariant(
  key: string,
  explicit?: TableActionButtonVariant,
): TableActionButtonVariant {
  return TABLE_ACTION_VARIANT_BY_KEY[key] ?? explicit ?? "outline";
}

export interface TableActionItem {
  key: string;
  icon: ReactNode;
  label: string;
  variant?: TableActionButtonVariant;
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  hidden?: boolean;
}

interface TableActionsCellProps {
  actions: TableActionItem[];
}

export function TableActionsCell({ actions }: TableActionsCellProps) {
  const visible = actions.filter((action) => !action.hidden);
  if (visible.length === 0) return null;

  return (
    <div className="flex flex-nowrap items-center gap-0.5">
      {visible.map((action) => (
        <CustomToolTip key={action.key} content={action.label}>
          <CustomButton
            variant={resolveTableActionVariant(action.key, action.variant)}
            size="icon-sm"
            className="size-8 shrink-0 rounded-lg"
            loading={action.loading}
            disabled={action.disabled}
            aria-label={action.label}
            onClick={(event) => {
              event.stopPropagation();
              action.onClick();
            }}
          >
            {action.icon}
          </CustomButton>
        </CustomToolTip>
      ))}
    </div>
  );
}

export interface CreateActionsColumnOptions {
  header?: string;
  className?: string;
}

export function createActionsColumn<T>(
  getActions: (row: T) => TableActionItem[],
  options?: CreateActionsColumnOptions,
): ColumnDef<T> {
  return {
    id: "actions",
    header: options?.header ?? "Actions",
    meta: { className: options?.className ?? TABLE_ACTIONS_COLUMN_CLASS },
    // First row is the tour's `row-actions` target.
    cell: ({ row }) => (
      <div data-tour={row.index === 0 ? "row-actions" : undefined}>
        <TableActionsCell actions={getActions(row.original)} />
      </div>
    ),
  };
}

export interface ViewEditDeleteActionsParams<T> {
  row: T;
  rowId?: string | number;
  canView?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  deleteDisabled?: boolean;
  deleteDisabledLabel?: string;
  labels: { view: string; edit: string; delete: string };
  onView: (row: T) => void;
  onEdit: (row: T) => void;
  onDelete: (row: T) => void;
  deletingId?: string | number | null;
  getRowId?: (row: T) => string | number;
}

export function buildViewEditDeleteActions<T>({
  row,
  rowId,
  canView = true,
  canEdit = true,
  canDelete = true,
  deleteDisabled = false,
  deleteDisabledLabel,
  labels,
  onView,
  onEdit,
  onDelete,
  deletingId,
  getRowId,
}: ViewEditDeleteActionsParams<T>): TableActionItem[] {
  const id = rowId ?? (getRowId ? getRowId(row) : undefined);

  return [
    {
      key: "view",
      icon: <Eye className="h-4 w-4" />,
      label: labels.view,
      variant: "view",
      hidden: !canView,
      onClick: () => onView(row),
    },
    {
      key: "edit",
      icon: <Edit2 className="h-4 w-4" />,
      label: labels.edit,
      variant: "edit",
      hidden: !canEdit,
      onClick: () => onEdit(row),
    },
    {
      key: "delete",
      icon: <Trash2 className="h-4 w-4" />,
      label:
        deleteDisabled && deleteDisabledLabel
          ? deleteDisabledLabel
          : labels.delete,
      variant: "delete",
      hidden: !canDelete,
      disabled: deleteDisabled,
      loading: id != null && deletingId === id,
      onClick: () => onDelete(row),
    },
  ];
}
