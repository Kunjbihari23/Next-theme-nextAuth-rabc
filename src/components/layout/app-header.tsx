"use client";

import AppBreadcrumb from "@/components/common/AppBreadcrumb";
import { ThemeCustomizer } from "@/components/common/ThemeCustomizer";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { CommandMenu } from "@/components/layout/command-menu";
import { UserMenu } from "@/components/layout/user-menu";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { isNavActive, navGroups } from "@/config/nav";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";

function useBreadcrumb() {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  for (const group of navGroups) {
    for (const item of group.items) {
      const child = item.children?.find((c) => isNavActive(pathname, c.href));
      if (child) return [{ label: t(item.label) }, { label: t(child.label) }];
      if (isNavActive(pathname, item.href)) {
        return item.href === "/"
          ? [{ label: t(item.label) }]
          : [{ label: t("home"), href: "/" }, { label: t(item.label) }];
      }
    }
  }
  return [{ label: t("home"), href: "/" }];
}

export function AppHeader() {
  const t = useTranslations("Nav");
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur-md sm:px-4">
      <SidebarTrigger aria-label={t("toggleSidebar")} />
      <Separator orientation="vertical" className="mx-1 h-5!" />
      <div className="min-w-0 flex-1 [&_nav]:mb-0">
        <AppBreadcrumb items={useBreadcrumb()} />
      </div>
      <div className="hidden flex-1 justify-center md:flex">
        <CommandMenu />
      </div>
      <div className="flex flex-1 items-center justify-end gap-1">
        <ThemeCustomizer />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
