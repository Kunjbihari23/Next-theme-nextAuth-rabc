import {
  Sidebar,
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";
import AppSidebar from "./Appsidebar";
import Header from "./Header";
import { heightHeader } from "@/utils/constants";

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex h-screen">
      <SidebarProvider>
        <Sidebar collapsible="offcanvas" className="border-r">
          <AppSidebar />
        </Sidebar>
        <SidebarInset className="flex-1 m-0! rounded-none! w-full bg-background! flex flex-col min-h-0 overflow-hidden!">
          <Header />
          <div
            className={`flex-1 overflow-auto no-scrollbar p-4 md:p-7`}
            style={{ minHeight: `calc(100dvh-${heightHeader})` }}
          >
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
};

export default MainLayout;
