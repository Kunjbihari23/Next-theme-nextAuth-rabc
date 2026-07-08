"use client";

import { cn } from "@/lib/utils";
import { KeyRound } from "lucide-react";

interface SettingsSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  can_edit: boolean;
}

export function SettingsSidebar({
  activeTab,
  setActiveTab,
  can_edit,
}: SettingsSidebarProps) {
  const sidebarItems = can_edit
    ? [
        {
          id: "change-password",
          title: "Change Password",
          icon: <KeyRound className="h-4 w-4" />,
        },
      ]
    : [];

  return (
    <nav className="flex space-x-2 lg:flex-col lg:space-x-0 lg:space-y-2">
      {sidebarItems.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "flex  w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors text-left",
              isActive
                ? "bg-primary cursor-default text-primary-foreground shadow-sm"
                : "text-muted-foreground cursor-pointer hover:bg-muted hover:text-foreground",
            )}
          >
            {item.icon}
            {item.title}
          </button>
        );
      })}
    </nav>
  );
}
