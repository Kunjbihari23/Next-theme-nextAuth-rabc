"use client";

import { useSession } from "@/components/auth/session-provider";
import { navGroups, type NavGroup } from "@/config/nav";
import { can } from "@/lib/permissions";

/** Nav groups the signed-in user may see (cosmetic; pages enforce). */
export function useNavGroups(): NavGroup[] {
  const { permissions } = useSession();
  return navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => !item.permission || can(permissions, item.permission),
      ),
    }))
    .filter((group) => group.items.length > 0);
}
