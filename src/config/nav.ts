import type { Permission } from "@/config/permissions";
import type messages from "@messages/en.json";
import {
  LayoutDashboard,
  LayoutGrid,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";

type NavLabel = keyof (typeof messages)["Nav"];

export type NavItem = {
  key: string;
  label: NavLabel;
  href: string;
  icon: LucideIcon;
  /** Hidden when the user lacks it (cosmetic; pages still check). */
  permission?: Permission;
  children?: Omit<NavItem, "icon" | "children">[];
};

export type NavGroup = { label: NavLabel; items: NavItem[] };

/** The sidebar, breadcrumbs and ⌘K menu all read this. Add a module here. */
export const navGroups: NavGroup[] = [
  {
    label: "groupMain",
    items: [
      {
        key: "dashboard",
        label: "dashboard",
        href: "/",
        icon: LayoutDashboard,
        permission: "dashboard.view",
      },
    ],
  },
  {
    label: "groupManage",
    items: [
      {
        key: "users",
        label: "users",
        href: "/users",
        icon: Users,
        permission: "users.view",
      },
    ],
  },
  {
    label: "groupSystem",
    items: [
      { key: "settings", label: "settings", href: "/settings", icon: Settings },
      {
        key: "components",
        label: "components",
        href: "/components",
        icon: LayoutGrid,
      },
    ],
  },
];

export function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
