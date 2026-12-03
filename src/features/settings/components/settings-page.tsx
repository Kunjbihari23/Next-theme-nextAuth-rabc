"use client";

import { useSession } from "@/components/auth/session-provider";
import { DetailSection } from "@/components/common/DetailSection";
import { ModulePageHeader } from "@/components/common/ModulePageHeader";
import { ThemeCustomizer } from "@/components/common/ThemeCustomizer";
import { KeyRound, Palette, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

/** `passwordForm` comes from the auth feature via the route (features never import each other). */
export function SettingsPage({ passwordForm }: { passwordForm: ReactNode }) {
  const t = useTranslations("Settings");
  const { user } = useSession();

  return (
    <div className="@container space-y-5">
      <ModulePageHeader title={t("title")} subtitle={t("subtitle")} />

      <DetailSection title={t("profile")} icon={<UserRound />}>
        <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">{t("name")}</dt>
            <dd className="font-medium">{user.name}</dd>
          </div>
          <span aria-hidden className="text-border">
            |
          </span>
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">{t("emailLabel")}</dt>
            <dd className="font-medium">{user.email}</dd>
          </div>
          <span aria-hidden className="text-border">
            |
          </span>
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">{t("role")}</dt>
            <dd className="font-medium capitalize">{user.role}</dd>
          </div>
        </dl>
      </DetailSection>

      <DetailSection title={t("appearance")} icon={<Palette />}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">{t("appearanceHint")}</p>
          <ThemeCustomizer withLabel />
        </div>
      </DetailSection>

      <DetailSection
        title={t("security")}
        subtitle={t("securityHint")}
        icon={<KeyRound />}
      >
        {passwordForm}
      </DetailSection>
    </div>
  );
}
