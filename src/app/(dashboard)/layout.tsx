import { SessionProvider } from "@/components/auth/session-provider";
import { AppShell } from "@/components/layout/app-shell";
import { AppShellSkeleton } from "@/components/layout/app-shell-skeleton";
import { requireSession } from "@/lib/auth/dal";
import { cookies } from "next/headers";
import { Suspense } from "react";

/** Reads the session on the server; every page still checks its own permission. */
async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  const sidebarOpen = (await cookies()).get("sidebar_state")?.value !== "false";
  return (
    <SessionProvider session={session}>
      <AppShell defaultOpen={sidebarOpen}>{children}</AppShell>
    </SessionProvider>
  );
}

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<AppShellSkeleton />}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
