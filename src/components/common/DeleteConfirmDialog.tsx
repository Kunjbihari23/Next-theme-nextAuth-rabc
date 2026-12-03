"use client";

import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import CustomConfirmationModal from "@/components/custom/CustomConfirmationModal";
import { Button } from "@/components/ui/button";
import type { DeleteTarget } from "@/hooks/use-delete-confirm";

/**
 * The one delete confirmation for every list. One row: "Delete {name}?".
 * Bulk: "Delete 3 users?" and the user must type DELETE (paste blocked).
 */
export function DeleteConfirmDialog({
  target,
  onClose,
  onConfirm,
  loading = false,
  itemsLabel,
  consequence,
}: {
  target: DeleteTarget | null;
  onClose: () => void;
  onConfirm: (ids: string[]) => void;
  loading?: boolean;
  /** "3 users"; defaults to "3 items". */
  itemsLabel?: (count: number) => string;
  /** What happens, e.g. "They lose access straight away. This cannot be undone." */
  consequence?: string;
}) {
  const t = useTranslations("DeleteConfirm");
  const tCommon = useTranslations("Common");
  const count = target?.ids.length ?? 0;
  const items = itemsLabel ? itemsLabel(count) : t("items", { count });
  const bulk = target != null && target.name == null;
  const what = consequence ?? t("consequence");

  return (
    <CustomConfirmationModal
      isOpen={target !== null}
      onClose={onClose}
      onConfirm={() => target && onConfirm(target.ids)}
      title={
        bulk
          ? t("manyTitle", { items })
          : t("oneTitle", { name: target?.name ?? "" })
      }
      contentText={
        bulk
          ? t.rich("manyDescription", {
              items,
              consequence: what,
              num: (chunks) => (
                <strong className="font-semibold text-foreground">
                  {chunks}
                </strong>
              ),
            })
          : what
      }
      typedConfirm={bulk ? "DELETE" : undefined}
      ConfirmText={tCommon("delete")}
      loading={loading}
    />
  );
}

/** Delete button for a table's bulk-action bar. */
export function BulkDeleteButton({ onClick }: { onClick: () => void }) {
  const tCommon = useTranslations("Common");
  return (
    <Button variant="destructive" size="sm" onClick={onClick}>
      <Trash2 />
      {tCommon("delete")}
    </Button>
  );
}
