"use client";
import type { ColumnDef } from "@tanstack/react-table";
import { Columns3, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TableColumnKey } from "@/constants/table-columns";
import {
  isLockedColumn,
  resolveHiddenColumns,
  useHiddenColumns,
  useTableColumnsStore,
} from "@/store/useTableColumnsStore";

/**
 * Columns the user may hide: data columns (`id` or `accessorKey`) that are
 * not locked in `TABLE_COLUMN_CONFIG`. `meta.label` names a column whose
 * header is JSX.
 */
function getHideableColumns<TData>(
  table: TableColumnKey,
  columns: ColumnDef<TData>[],
) {
  return columns.flatMap((column) => {
    const id =
      column.id ??
      ("accessorKey" in column ? String(column.accessorKey) : undefined);
    const label =
      column.meta?.label ??
      (typeof column.header === "string" ? column.header : undefined);
    if (!id || !label || isLockedColumn(table, id)) return [];
    return [{ id, label }];
  });
}

/** Customize Columns control for `GlobalFilter`'s `trailing` slot. */
export function ColumnCustomizeMenu<TData>({
  table,
  columns,
  size = "default",
}: Readonly<{
  table: TableColumnKey;
  columns: ColumnDef<TData>[];
  /** `sm` = 36px pill, matching `GlobalFilter size="sm"`. */
  size?: "default" | "sm";
}>) {
  const t = useTranslations("GlobalTable");
  const hidden = useHiddenColumns(table);
  const setColumnVisible = useTableColumnsStore((s) => s.setColumnVisible);
  const reset = useTableColumnsStore((s) => s.reset);

  const items = getHideableColumns(table, columns);
  if (items.length === 0) return null;
  const hiddenCount = items.filter((item) => hidden.includes(item.id)).length;
  const defaults = resolveHiddenColumns(table, undefined);
  const isDefault =
    hidden.length === defaults.length &&
    hidden.every((id) => defaults.includes(id));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className={
            size === "sm"
              ? "h-9 shrink-0 rounded-xl border-border/70 bg-card px-3 text-xs text-muted-foreground shadow-none hover:text-foreground [&_svg]:size-3.5"
              : "h-10 shrink-0 rounded-xl border-border/70 bg-card px-3.5 text-[0.8125rem] text-muted-foreground shadow-none hover:text-foreground"
          }
        >
          <Columns3 className="h-4 w-4" aria-hidden />
          <span>{t("customizeColumns")}</span>
          {hiddenCount > 0 ? (
            <Badge
              className="ml-0.5 h-5 min-w-5 rounded-full px-1.5 text-[10px] font-bold"
              aria-label={t("hiddenColumns", { count: hiddenCount })}
            >
              {hiddenCount}
            </Badge>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        collisionPadding={16}
        className="flex max-h-[min(var(--radix-dropdown-menu-content-available-height),24rem)] w-60 flex-col overflow-hidden rounded-2xl border-border/80 p-1.5 shadow-xl"
      >
        <DropdownMenuLabel>{t("visibleColumns")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {items.map((item) => (
            <DropdownMenuCheckboxItem
              key={item.id}
              checked={!hidden.includes(item.id)}
              onSelect={(event) => event.preventDefault()}
              onCheckedChange={(value) =>
                setColumnVisible(table, item.id, !!value)
              }
            >
              {item.label}
            </DropdownMenuCheckboxItem>
          ))}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={isDefault}
          onSelect={(event) => {
            event.preventDefault();
            reset(table);
          }}
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          {t("resetColumns")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
