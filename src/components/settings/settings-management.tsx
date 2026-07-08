"use client";

import { SettingsSidebar } from "@/components/settings/settings-sidebar";
import Loader from "@/components/ui/Loader";
import { usePermission } from "@/hooks/usePermissions";
import { useState } from "react";
import ChangePassword from "./ChangePasswordForm";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("change-password");

  const { can_view, can_edit, isReady } = usePermission("Settings");

  if (!isReady) {
    return <Loader />;
  }

  if (!can_view) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight">Access Denied</h2>
          <p className="text-muted-foreground">
            You do not have permission to view this module.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="space-y-1 border-b border-border mb-3">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Settings
          </h1>
          <p className="text-muted-foreground mb-3">
            Manage your account settings and preferences
          </p>
        </div>

        {/* Layout */}
        <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
          {/* Sidebar Area */}
          <aside className="lg:w-1/5 xl:w-1/6">
            <SettingsSidebar
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              can_edit={can_edit}
            />
          </aside>

          {/* Content Area */}
          <div className="flex-1 lg:max-w-3xl">
            {activeTab === "change-password" && can_edit && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h2 className="text-xl font-semibold tracking-tight">
                    Change Password
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Update your password to keep your account secure.
                  </p>
                </div>
                <ChangePassword />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
