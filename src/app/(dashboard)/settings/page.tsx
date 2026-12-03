import { requireSession } from "@/lib/auth/dal";
import { ChangePasswordForm } from "@/features/auth/components/change-password-form";
import { SettingsPage } from "@/features/settings/components/settings-page";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Settings"))("title") };
}

export default async function Page() {
  await requireSession();
  return <SettingsPage passwordForm={<ChangePasswordForm />} />;
}
