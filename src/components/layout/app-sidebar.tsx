"use client";

import { AppLogo } from "@/components/brand/AppLogo";
import {
  LiquidPill,
  LiquidSubmenu,
  LiquidSubmenuItem,
  PopIcon,
  SpringChevron,
  liquidActiveClass,
  liquidIdleClass,
  liquidSoftActiveClass,
} from "@/components/layout/sidebar-motion";
import { useNavGroups } from "@/components/layout/use-nav";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { isNavActive, type NavItem } from "@/config/nav";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

/** overflow-visible lets the sliding pill travel between items. */
const itemBase =
  "h-10 gap-2.5 overflow-visible rounded-xl px-2.5 text-[0.8125rem] font-medium text-muted-foreground hover:bg-brand-light hover:text-brand [&>svg]:size-4.5";

export function AppSidebar() {
  const groups = useNavGroups();
  const t = useTranslations("Nav");

  return (
    <Sidebar variant="floating" collapsible="icon">
      <SidebarHeader className="h-14 justify-center">
        <Link
          href="/"
          aria-label={t("home")}
          className="rounded-lg px-1 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:px-0"
        >
          <AppLogo
            withName
            className="[&>span:last-child]:group-data-[collapsible=icon]:hidden"
          />
        </Link>
      </SidebarHeader>
      <SidebarContent className="no-scrollbar">
        {groups.map((group) => (
          <SidebarGroup key={group.label} className="py-1">
            <SidebarGroupLabel>{t(group.label)}</SidebarGroupLabel>
            <SidebarMenu className="gap-1">
              {group.items.map((item) => (
                <NavEntry key={item.key} item={item} />
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}

function NavEntry({ item }: { item: NavItem }) {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  const children = item.children ?? [];
  const childActive = children.some((c) => isNavActive(pathname, c.href));
  const [open, setOpen] = useState(childActive);
  const Icon = item.icon;
  const close = () => isMobile && setOpenMobile(false);

  if (children.length === 0 || collapsed) {
    const active = isNavActive(pathname, item.href) || childActive;
    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          tooltip={t(item.label)}
          className={cn(itemBase, active ? liquidActiveClass : liquidIdleClass)}
        >
          <Link
            href={children[0]?.href ?? item.href}
            aria-current={active ? "page" : undefined}
            onClick={close}
          >
            {active ? <LiquidPill layoutId="sidebar-active" /> : null}
            <PopIcon active={active}>
              <Icon className="size-4.5" />
            </PopIcon>
            <span>{t(item.label)}</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  const submenuId = `nav-${item.key}`;
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        aria-expanded={open}
        aria-controls={submenuId}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          itemBase,
          childActive && !open ? liquidActiveClass : liquidIdleClass,
        )}
      >
        {childActive && !open ? <LiquidPill layoutId="sidebar-active" /> : null}
        <PopIcon active={childActive}>
          <Icon className="size-4.5" />
        </PopIcon>
        <span className="flex-1">{t(item.label)}</span>
        <SpringChevron open={open} className="size-3.5 opacity-70" />
      </SidebarMenuButton>
      <LiquidSubmenu
        id={submenuId}
        open={open}
        className="mt-1 ml-3.5 space-y-1 border-l border-sidebar-border pl-2"
      >
        {children.map((child) => {
          const active = isNavActive(pathname, child.href);
          return (
            <LiquidSubmenuItem key={child.key}>
              <SidebarMenuButton
                asChild
                size="sm"
                className={cn(
                  "h-9 overflow-visible rounded-lg text-muted-foreground hover:bg-brand-light hover:text-brand",
                  active ? liquidSoftActiveClass : liquidIdleClass,
                )}
              >
                <Link
                  href={child.href}
                  aria-current={active ? "page" : undefined}
                  onClick={close}
                >
                  {active ? (
                    <LiquidPill layoutId="sidebar-active-child" tone="soft" />
                  ) : null}
                  <span>{t(child.label)}</span>
                </Link>
              </SidebarMenuButton>
            </LiquidSubmenuItem>
          );
        })}
      </LiquidSubmenu>
    </SidebarMenuItem>
  );
}
