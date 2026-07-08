"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { sidebarNavigationItems, useAuthStore } from "@/store/useAuthStore";
import { NavIcons } from "@/utils/access-control";
import { heightHeader } from "@/utils/constants";
import { ChevronDown, ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useCallback } from "react";

const Appsidebar = () => {
  const { open, isMobile } = useSidebar();
  const sidebarCollapsed = !open && !isMobile;
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const pathname = usePathname();

  const checkActive = useCallback(
    (path: string) => {
      if (!path) return false;
      if (path === "/") return pathname === "/";

      const segments = pathname.split("/").filter(Boolean);
      const pathSegments = path.split("/").filter(Boolean);

      if (pathSegments.length === 0) return pathname === "/";

      return pathSegments.every(
        (segment, index) => segments[index] === segment,
      );
    },
    [pathname],
  );

  const isLoaded = useAuthStore((state) => state._hasHydrated);
  const filteredNavItems = sidebarNavigationItems;

  const toggleSubmenu = (key: string) => {
    setOpenKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  useEffect(() => {
    if (filteredNavItems) {
      filteredNavItems.forEach((item: any) => {
        const isChildActive = item.children?.some((child: any) =>
          checkActive(child.path),
        );
        if (isChildActive) {
          setOpenKeys((prev) => {
            if (prev.includes(item.key)) return prev;
            return [...prev, item.key];
          });
        }
      });
    }
  }, [pathname, filteredNavItems, checkActive]);

  return (
    <div
      className={cn(
        "bg-background flex h-full w-full flex-col transition-all duration-300 relative overflow-y-auto no-scrollbar",
      )}
    >
      {/* Header */}
      <div
        className="flex items-center justify-center border-b px-3 py-2 shrink-0"
        style={{ height: heightHeader }}
      >
        {sidebarCollapsed ? (
          <div className="w-10 h-10 rounded bg-muted" />
        ) : (
          <div className="flex items-center gap-2.5 w-full min-w-0">
            <div className="w-10 h-10 rounded bg-muted shrink-0" />
            <div className="min-w-0">
              <h1 className="font-bold text-sm text-sidebar-foreground leading-tight truncate">
                Admin Panel
              </h1>
              <p className="text-[11px] text-sidebar-foreground/70 leading-tight truncate">
                Licence Management
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Menu */}
      {isLoaded ? (
        <nav className="p-2 space-y-2 flex-1">
          {filteredNavItems.map((item: any) => (
            <SidebarItem
              key={item.key}
              item={item}
              pathname={pathname}
              collapsed={sidebarCollapsed}
              openKeys={openKeys}
              toggleSubmenu={toggleSubmenu}
              checkActive={checkActive}
            />
          ))}
        </nav>
      ) : (
        <nav className="p-3 space-y-2 flex-1">
          {[...Array(6)].map((_, index) => (
            <SkeletonItem key={index} collapsed={sidebarCollapsed} />
          ))}
        </nav>
      )}
    </div>
  );
};

const SidebarItem = ({
  item,
  collapsed,
  openKeys,
  toggleSubmenu,
  checkActive,
}: any) => {
  const Icon: any = NavIcons[item?.key];

  const isParentActive =
    checkActive(item.path) ||
    item.children?.some((child: any) => checkActive(child.path));

  const isActive = isParentActive;
  const isOpen = openKeys.includes(item.key);

  if (item.children?.length > 0) {
    return (
      <div>
        {/* Parent with toggle */}
        <Button
          variant={isActive ? "default" : "ghost"}
          className={cn(
            "w-full p-6 justify-between",
            collapsed && "px-2 justify-center",
            !isActive && "hover:bg-muted! hover:text-foreground!",
          )}
          size={"lg"}
          onClick={() => toggleSubmenu(item.key)}
        >
          <div className="flex items-center">
            {Icon && <Icon className=" shrink-0 w-5! h-auto!" />}
            {!collapsed && <span className="ml-3 truncate">{item.label}</span>}
          </div>
          {!collapsed &&
            (isOpen ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            ))}
        </Button>

        {isOpen && !collapsed && (
          <div className="ml-6 space-y-1">
            {item.children.map((child: any) => {
              const ChildIcon = child.icon;
              const childActive = checkActive(child.path);
              return (
                <Link key={child.key} href={child.path}>
                  <Button
                    variant={childActive ? "default" : "ghost"}
                    className={cn(
                      "w-full flex items-center p-6 justify-start ",
                      !childActive && "hover:bg-muted! hover:text-foreground!",
                    )}
                    size={"lg"}
                  >
                    {ChildIcon && (
                      <ChildIcon className="h-5 w-5 shrink-0 opacity-75" />
                    )}
                    <span className="ml-2 truncate">{child.label}</span>
                  </Button>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.path}
      className={`flex items-center w-full ${
        collapsed ? "justify-center" : ""
      }`}
    >
      <Button
        variant={isActive ? "default" : "ghost"}
        className={cn(
          "w-full p-6 justify-start",
          collapsed && "px-2",
          !isActive && "hover:bg-muted! hover:text-foreground!",
        )}
        size={"lg"}
      >
        {Icon && <Icon className=" shrink-0 w-5! h-auto!" />}
        {!collapsed && <span className="ml-3 truncate">{item.label}</span>}
      </Button>
    </Link>
  );
};

const SkeletonItem = ({ collapsed }: { collapsed: boolean }) => {
  return (
    <div
      className={cn(
        "w-full h-12 flex items-center rounded-xl animate-pulse",
        collapsed ? "px-2 justify-center" : "px-4 justify-start",
      )}
    >
      <div className="w-5 h-5 shrink-0 rounded bg-foreground/20" />
      {!collapsed && <div className="ml-3 h-4 rounded bg-foreground/50 w-32" />}
    </div>
  );
};

export default Appsidebar;
