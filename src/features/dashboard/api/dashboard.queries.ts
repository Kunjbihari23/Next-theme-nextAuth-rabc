import API from "@/config/api/api";
import instance from "@/config/instance/instance";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

export const dashboardStatsSchema = z.object({
  totalUsers: z.number(),
  activeUsers: z.number(),
  invitedUsers: z.number(),
  suspendedUsers: z.number(),
  signups: z.array(z.object({ month: z.string(), count: z.number() })),
});
export type DashboardStats = z.infer<typeof dashboardStatsSchema>;

/** The only source of dashboard query keys. */
export const dashboardQueries = {
  all: () => ["dashboard"] as const,
  stats: () =>
    queryOptions({
      queryKey: [...dashboardQueries.all(), "stats"] as const,
      queryFn: async ({ signal }) => {
        const res = await instance.get<unknown>({
          url: API.dashboard.stats,
          signal,
        });
        return dashboardStatsSchema.parse(res.data);
      },
    }),
};
