"use client";

import CustomInput from "@/components/custom/CustomInput";
import CustomPasswordInput from "@/components/custom/CustomPasswordInput";
import { Button } from "@/components/ui/button";
import { useLogin } from "@/features/auth/api/auth.mutations";
import { AuthCard } from "@/features/auth/components/auth-shell";
import {
  createLoginSchema,
  type LoginValues,
} from "@/features/auth/schemas/auth.schema";
import { safeNextPath } from "@/lib/auth/redirect";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";

export function LoginForm() {
  const t = useTranslations("Auth");
  const tv = useTranslations("Validation");
  const router = useRouter();
  const next = safeNextPath(useSearchParams().get("next"));

  const { control, handleSubmit, setError } = useForm<LoginValues>({
    resolver: zodResolver(createLoginSchema(tv)),
    defaultValues: { email: "", password: "" },
  });

  const { mutate, isPending } = useLogin({
    setError,
    onSuccess: () => {
      router.replace(next);
      router.refresh();
    },
  });

  return (
    <AuthCard title={t("title")} subtitle={t("subtitle")}>
      <form
        noValidate
        onSubmit={handleSubmit((data) => mutate({ id: undefined, data }))}
        className="space-y-4"
      >
        <CustomInput
          name="email"
          control={control}
          label={t("email")}
          type="email"
          placeholder="you@example.com"
          icon={<Mail className="size-4" />}
          additionalPropsInput={{ autoComplete: "email", inputMode: "email" }}
        />
        <CustomPasswordInput
          name="password"
          control={control}
          label={t("password")}
          placeholder="••••••••"
          labelAction={
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-primary hover:underline"
            >
              {t("forgot")}
            </Link>
          }
          additionalPropsInput={{ autoComplete: "current-password" }}
        />
        <Button
          type="submit"
          className="w-full"
          loading={isPending}
          loadingText={t("signingIn")}
        >
          {t("signIn")}
        </Button>
      </form>
    </AuthCard>
  );
}
