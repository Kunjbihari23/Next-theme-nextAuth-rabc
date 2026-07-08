import { KeyRound, LayoutDashboard, LucideIcon, Settings } from "lucide-react";

export interface NavigationItem {
  key: string;
  label: string;
  hide: boolean;
  path: string;
  children?: NavigationItem[];
  permissions?: string[];
}

export const NavIcons: Record<string, LucideIcon> = {
  Dashboard: LayoutDashboard,
};

export const navigationItems: NavigationItem[] = [
  {
    key: "Dashboard",
    path: "/",
    label: "Dashboard",
    hide: false,
  },
];
