"use client";

import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { TEST_ACCOUNTS } from "@/features/auth/config";
import { FlaskConical } from "lucide-react";
import { useTranslations } from "next-intl";

/** Test-only shortcut: signs in with a mock account. Hidden unless NEXT_PUBLIC_TEST_LOGIN=true. */
export function TestLogin({
  onPick,
  disabled,
}: {
  onPick: (account: (typeof TEST_ACCOUNTS)[number]) => void;
  disabled?: boolean;
}) {
  const t = useTranslations("Auth");
  if (env.NEXT_PUBLIC_TEST_LOGIN !== "true") return null;

  return (
    <div className="space-y-2.5 rounded-xl border border-dashed border-status-yellow-text/40 bg-status-yellow-bg/60 p-3">
      <p className="flex items-center gap-2 text-xs font-medium text-status-yellow-text">
        <FlaskConical className="size-3.5 shrink-0" aria-hidden />
        {t("testNote")}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {TEST_ACCOUNTS.map((account) => (
          <Button
            key={account.key}
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => onPick(account)}
            className="h-auto flex-col items-start gap-0 py-1.5 text-left"
          >
            <span className="text-xs font-semibold">
              {t(`testAs.${account.key}`)}
            </span>
            <span className="text-[11px] font-normal text-muted-foreground">
              {account.email}
            </span>
          </Button>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">
        {t("testPassword", { password: TEST_ACCOUNTS[0].password })}
      </p>
    </div>
  );
}
