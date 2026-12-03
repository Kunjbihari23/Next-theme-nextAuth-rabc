import { usersPermissions } from "@/features/users/config";
import { UsersPage } from "@/features/users/components/users-page";
import { requirePermission } from "@/lib/auth/dal";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Users"))("title") };
}

export default async function Page() {
  await requirePermission(usersPermissions.view);
  return (
    <Suspense>
      <UsersPage />
    </Suspense>
  );
}
