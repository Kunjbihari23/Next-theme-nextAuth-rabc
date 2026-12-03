"use client";

import CustomInput from "@/components/custom/CustomInput";
import CustomPasswordInput from "@/components/custom/CustomPasswordInput";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useLogin } from "@/features/auth/api/auth.mutations";
import { AuthCard } from "@/features/auth/components/auth-shell";
import { TestLogin } from "@/features/auth/components/test-login";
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
import { Controller, useForm } from "react-hook-form";

export function LoginForm() {
  const t = useTranslations("Auth");
  const tv = useTranslations("Validation");
  const router = useRouter();
  const next = safeNextPath(useSearchParams().get("next"));

  const { control, handleSubmit, setError, setValue } = useForm<LoginValues>({
    resolver: zodResolver(createLoginSchema(tv)),
    defaultValues: { email: "", password: "", remember: false },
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
          additionalPropsInput={{ autoComplete: "current-password" }}
        />
        <div className="flex items-center justify-between gap-3">
          <Controller
            name="remember"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember-me"
                  checked={field.value}
                  onCheckedChange={(checked) =>
                    field.onChange(checked === true)
                  }
                />
                <Label
                  htmlFor="remember-me"
                  className="cursor-pointer text-sm font-normal text-muted-foreground"
                >
                  {t("remember")}
                </Label>
              </div>
            )}
          />
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-primary hover:underline"
          >
            {t("forgot")}
          </Link>
        </div>
        <Button
          type="submit"
          className="w-full"
          loading={isPending}
          loadingText={t("signingIn")}
        >
          {t("signIn")}
        </Button>
      </form>
      <TestLogin
        disabled={isPending}
        onPick={({ email, password }) => {
          setValue("email", email);
          setValue("password", password);
          void handleSubmit((data) => mutate({ id: undefined, data }))();
        }}
      />
    </AuthCard>
  );
}
