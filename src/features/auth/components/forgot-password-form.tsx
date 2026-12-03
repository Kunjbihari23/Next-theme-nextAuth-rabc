"use client";

import CustomInput from "@/components/custom/CustomInput";
import { Button } from "@/components/ui/button";
import { useForgotPassword } from "@/features/auth/api/auth.mutations";
import { AuthCard } from "@/features/auth/components/auth-shell";
import {
  createForgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/features/auth/schemas/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useForm } from "react-hook-form";

export function ForgotPasswordForm() {
  const t = useTranslations("Auth");
  const tv = useTranslations("Validation");
  const { control, handleSubmit, setError } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(createForgotPasswordSchema(tv)),
    defaultValues: { email: "" },
  });
  const { mutate, isPending, isSuccess } = useForgotPassword({ setError });

  return (
    <AuthCard
      title={t("forgotTitle")}
      subtitle={t("forgotSubtitle")}
      footer={
        <Link
          href="/login"
          className="font-medium text-primary hover:underline"
        >
          {t("backToSignIn")}
        </Link>
      }
    >
      {isSuccess ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-lg bg-status-green-bg p-3 text-sm text-status-green-text"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          {t("linkSent")}
        </p>
      ) : (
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
          <Button
            type="submit"
            className="w-full"
            loading={isPending}
            loadingText={t("sending")}
          >
            {t("sendLink")}
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
