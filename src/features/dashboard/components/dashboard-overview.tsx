"use client";

import { ModulePageHeader } from "@/components/common/ModulePageHeader";
import { QueryPageState } from "@/components/common/QueryPageState";
import { StatCard } from "@/components/common/StatCard";
import { GlobalCard } from "@/components/common/GlobalCard";
import {
  dashboardQueries,
  type DashboardStats,
} from "@/features/dashboard/api/dashboard.queries";
import { useQuery } from "@tanstack/react-query";
import { MailPlus, UserCheck, UserX, Users } from "lucide-react";
import { useTranslations } from "next-intl";

export function DashboardOverview() {
  const t = useTranslations("Dashboard");
  const query = useQuery(dashboardQueries.stats());

  return (
    <div className="space-y-6">
      <ModulePageHeader title={t("title")} subtitle={t("subtitle")} />
      <QueryPageState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        data={query.data}
        onRetry={() => void query.refetch()}
      >
        {query.data ? <Overview stats={query.data} /> : null}
      </QueryPageState>
    </div>
  );
}

function Overview({ stats }: { stats: DashboardStats }) {
  const t = useTranslations("Dashboard");
  const share = (n: number) =>
    t("ofTotal", {
      percent: stats.totalUsers ? Math.round((n / stats.totalUsers) * 100) : 0,
    });
  const max = Math.max(1, ...stats.signups.map((s) => s.count));

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title={t("totalUsers")} value={stats.totalUsers} icon={Users} accent="sky" />
        <StatCard title={t("activeUsers")} value={stats.activeUsers} icon={UserCheck} accent="emerald" hint={share(stats.activeUsers)} />
        <StatCard title={t("invitedUsers")} value={stats.invitedUsers} icon={MailPlus} accent="amber" hint={share(stats.invitedUsers)} />
        <StatCard title={t("suspendedUsers")} value={stats.suspendedUsers} icon={UserX} accent="rose" hint={share(stats.suspendedUsers)} />
      </div>

      <GlobalCard
        className="mt-0"
        title={t("signups")}
        subtitle={t("signupsHint")}
        titleClassName="text-base"
      >
        <ol
          aria-label={t("signups")}
          className="flex h-48 items-end gap-1.5 sm:gap-3"
        >
          {stats.signups.map(({ month, count }) => (
            <li
              key={month}
              className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"
            >
              <span className="text-xs font-medium tabular-nums text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
                {count}
              </span>
              <span
                className="w-full rounded-t-md bg-primary/80 transition-[height,background-color] group-hover:bg-primary duration-500"
                style={{ height: `${Math.max(4, (count / max) * 100)}%` }}
                aria-hidden
              />
              <span className="text-[11px] text-muted-foreground">{month}</span>
            </li>
          ))}
        </ol>
      </GlobalCard>
    </>
  );
}
