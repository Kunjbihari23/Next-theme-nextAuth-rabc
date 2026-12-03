import API from "@/config/api/api";
import instance from "@/config/instance/instance";
import type { UserRole, UserStatus } from "@/features/users/config";
import { usersPageSchema } from "@/features/users/schemas/users.schema";
import { keepPreviousData, queryOptions } from "@tanstack/react-query";

export type UsersListQuery = {
  page: number;
  pageSize: number;
  q?: string;
  role?: UserRole;
  status?: UserStatus;
  sort?: string;
};

/** The only source of users query keys. Invalidate with usersQueries.all(). */
export const usersQueries = {
  all: () => ["users"] as const,
  list: (params: UsersListQuery) =>
    queryOptions({
      queryKey: [...usersQueries.all(), "list", params] as const,
      queryFn: async ({ signal }) => {
        // The list envelope keeps `meta` beside `data`, so parse the whole body.
        const body = await instance.get<unknown>({
          url: API.users.list,
          params,
          signal,
        });
        return usersPageSchema.parse(body);
      },
      placeholderData: keepPreviousData,
    }),
};
