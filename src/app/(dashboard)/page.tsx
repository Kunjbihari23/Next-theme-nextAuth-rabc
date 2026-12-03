import { DashboardOverview } from "@/features/dashboard/components/dashboard-overview";
import { requirePermission } from "@/lib/auth/dal";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Dashboard"))("title") };
}

export default async function DashboardPage() {
  await requirePermission("dashboard.view");
  return <DashboardOverview />;
}
