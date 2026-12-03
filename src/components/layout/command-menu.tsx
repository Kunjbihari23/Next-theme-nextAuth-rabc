"use client";

import {
  CommandPaletteTrigger,
  GlobalCommandPalette,
} from "@/components/common/GlobalCommandPalette";
import { useNavGroups } from "@/components/layout/use-nav";
import { useCommandPaletteShortcut } from "@/hooks/use-command-palette-shortcut";
import { matchesAllWords, searchWords } from "@/utils/command-search";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";

/** ⌘K / "/" page search over the permitted nav. */
export function CommandMenu() {
  const t = useTranslations("Nav");
  const router = useRouter();
  const groups = useNavGroups();
  const [open, setOpen] = useState(false);
  useCommandPaletteShortcut(open, setOpen);

  const pages = groups.flatMap((group) =>
    group.items.flatMap((item) => {
      const Icon = item.icon;
      const entries = item.children?.length
        ? item.children.map((child) => ({
            key: child.key,
            label: t(child.label),
            description: `${t(group.label)} · ${t(item.label)}`,
            href: child.href,
          }))
        : [
            {
              key: item.key,
              label: t(item.label),
              description: t(group.label),
              href: item.href,
            },
          ];
      return entries.map((entry) => ({
        id: entry.key,
        label: entry.label,
        description: entry.description,
        icon: <Icon className="size-4" />,
        onSelect: () => {
          setOpen(false);
          router.push(entry.href);
        },
      }));
    }),
  );

  return (
    <>
      <CommandPaletteTrigger
        onClick={() => setOpen(true)}
        placeholder={t("search")}
        className="h-9 w-full max-w-64 rounded-lg [&>span:first-child]:size-6"
      />
      <GlobalCommandPalette
        open={open}
        onOpenChange={setOpen}
        title={t("searchTitle")}
        description={t("searchDescription")}
        placeholder={t("search")}
        getGroups={(query) => {
          const words = searchWords(query);
          return [
            {
              heading: t("pages"),
              items: pages.filter((p) =>
                matchesAllWords(`${p.label} ${p.description}`, words),
              ),
            },
          ];
        }}
      />
    </>
  );
}
