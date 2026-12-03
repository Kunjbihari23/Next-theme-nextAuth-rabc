"use client";

import CustomPasswordInput from "@/components/custom/CustomPasswordInput";
import { Button } from "@/components/ui/button";
import { useResetPassword } from "@/features/auth/api/auth.mutations";
import { AuthCard } from "@/features/auth/components/auth-shell";
import {
  createResetPasswordSchema,
  type ResetPasswordValues,
} from "@/features/auth/schemas/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export function ResetPasswordForm() {
  const t = useTranslations("Auth");
  const tv = useTranslations("Validation");
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";

  const { control, handleSubmit, setError } = useForm<ResetPasswordValues>({
    resolver: zodResolver(createResetPasswordSchema(tv)),
    defaultValues: { password: "", confirmPassword: "" },
  });
  const { mutate, isPending } = useResetPassword({
    setError,
    onSuccess: () => {
      toast.success(t("resetDone"));
      router.replace("/login");
    },
  });

  const footer = (
    <Link href="/login" className="font-medium text-primary hover:underline">
      {t("backToSignIn")}
    </Link>
  );

  if (!token) {
    return (
      <AuthCard title={t("resetTitle")} footer={footer}>
        <p role="alert" className="text-sm text-destructive">
          {t("resetInvalid")}
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={t("resetTitle")}
      subtitle={t("resetSubtitle")}
      footer={footer}
    >
      <form
        noValidate
        onSubmit={handleSubmit(({ password }) =>
          mutate({ id: undefined, data: { token, password } }),
        )}
        className="space-y-4"
      >
        <CustomPasswordInput
          name="password"
          control={control}
          label={t("newPassword")}
          additionalPropsInput={{ autoComplete: "new-password" }}
        />
        <CustomPasswordInput
          name="confirmPassword"
          control={control}
          label={t("confirmPassword")}
          additionalPropsInput={{ autoComplete: "new-password" }}
        />
        <Button
          type="submit"
          className="w-full"
          loading={isPending}
          loadingText={t("resetting")}
        >
          {t("resetPassword")}
        </Button>
      </form>
    </AuthCard>
  );
}
