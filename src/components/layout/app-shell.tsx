import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import type { ReactNode } from "react";

/** Floating shell: rounded sidebar card on the left, rounded content card on the right. */
export function AppShell({
  defaultOpen,
  children,
}: {
  defaultOpen: boolean;
  children: ReactNode;
}) {
  return (
    <SidebarProvider defaultOpen={defaultOpen} className="h-svh overflow-clip">
      <div aria-hidden className="aura">
        <div className="aura-layer aura-layer-1" />
        <div className="aura-layer aura-layer-2" />
        <div className="aura-grain" />
      </div>
      <AppSidebar />
      <SidebarInset className="relative min-h-0 min-w-0 overflow-clip bg-canvas/85 shadow-sm backdrop-blur-xl md:my-2 md:mr-2 md:rounded-2xl md:border">
        <AppHeader />
        <div id="main" className="no-scrollbar flex-1 overflow-auto p-4 md:p-6">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
