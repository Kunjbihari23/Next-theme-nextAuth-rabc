"use client";

import CustomPasswordInput from "@/components/custom/CustomPasswordInput";
import { Button } from "@/components/ui/button";
import { useChangePassword } from "@/features/auth/api/auth.mutations";
import {
  createChangePasswordSchema,
  type ChangePasswordValues,
} from "@/features/auth/schemas/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export function ChangePasswordForm() {
  const t = useTranslations("Settings");
  const tv = useTranslations("Validation");
  const { control, handleSubmit, setError, reset } =
    useForm<ChangePasswordValues>({
      resolver: zodResolver(createChangePasswordSchema(tv)),
      defaultValues: {
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      },
    });
  const { mutate, isPending } = useChangePassword({
    setError,
    onSuccess: () => {
      toast.success(t("changed"));
      reset();
    },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(({ currentPassword, newPassword }) =>
        mutate({ id: undefined, data: { currentPassword, newPassword } }),
      )}
      className="grid gap-4 @lg:grid-cols-3"
    >
      <CustomPasswordInput
        name="currentPassword"
        control={control}
        label={t("currentPassword")}
        additionalPropsInput={{ autoComplete: "current-password" }}
      />
      <CustomPasswordInput
        name="newPassword"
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
      <div className="flex justify-end @lg:col-span-3">
        <Button type="submit" loading={isPending} loadingText={t("updating")}>
          {t("update")}
        </Button>
      </div>
    </form>
  );
}
