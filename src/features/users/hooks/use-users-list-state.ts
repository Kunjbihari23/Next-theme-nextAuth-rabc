"use client";

import { USER_ROLES, USER_STATUSES } from "@/features/users/config";
import {
  limitParser,
  literalParser,
  pageParser,
  searchParser,
  useListUrlState,
} from "@/hooks/use-list-url-state";

export const USERS_SORTS = [
  "name.asc",
  "name.desc",
  "role.asc",
  "role.desc",
  "status.asc",
  "status.desc",
  "createdAt.asc",
  "createdAt.desc",
] as const;

/** `/users?q=&page=&limit=&role=&status=&sort=` (module constant: stable). */
const USERS_LIST_KEYS = {
  q: searchParser,
  page: pageParser,
  limit: limitParser,
  role: literalParser(USER_ROLES),
  status: literalParser(USER_STATUSES),
  sort: literalParser(USERS_SORTS).withDefault("createdAt.desc"),
};

export const useUsersListState = () =>
  useListUrlState(USERS_LIST_KEYS, { syncUrl: true });
