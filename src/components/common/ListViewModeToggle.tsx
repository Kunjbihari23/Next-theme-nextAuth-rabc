"use client";

import { LayoutGrid, List as ListIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export type ListViewMode = "grid" | "table";

type ListViewModeToggleProps = {
  value: ListViewMode;
  onChange: (mode: ListViewMode) => void;
  className?: string;
  /** Accessible name for the control group. */
  "aria-label"?: string;
};

/**
 * Card / table layout switcher - same Tabs chrome as CreditManagement.
 * Default UX: grid (cards) first.
 */
export function ListViewModeToggle({
  value,
  onChange,
  className,
  "aria-label": ariaLabel,
}: ListViewModeToggleProps) {
  const t = useTranslations("Common");

  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        if (next === "grid" || next === "table") onChange(next);
      }}
      className={cn("w-fit gap-0", className)}
    >
      <TabsList aria-label={ariaLabel ?? t("viewMode")}>
        <TabsTrigger value="grid" aria-label={t("gridView")}>
          <LayoutGrid aria-hidden />
          <span className="hidden sm:inline">{t("gridView")}</span>
        </TabsTrigger>
        <TabsTrigger value="table" aria-label={t("listView")}>
          <ListIcon aria-hidden />
          <span className="hidden sm:inline">{t("listView")}</span>
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
