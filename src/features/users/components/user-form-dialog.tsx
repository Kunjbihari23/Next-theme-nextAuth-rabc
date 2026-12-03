"use client";

import { GlobalModal } from "@/components/common/GlobalModal";
import CustomInput from "@/components/custom/CustomInput";
import { CustomSelectControlled } from "@/components/custom/CustomSelectControlled";
import { Button } from "@/components/ui/button";
import { useSaveUser } from "@/features/users/api/users.mutations";
import { USER_ROLES, USER_STATUSES } from "@/features/users/config";
import {
  createUserFormSchema,
  type User,
  type UserFormValues,
} from "@/features/users/schemas/users.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Edit when set, create otherwise. */
  user?: User | null;
};

export function UserFormDialog({ open, onClose, user }: Props) {
  const t = useTranslations("Users");
  return (
    <GlobalModal
      isOpen={open}
      onClose={onClose}
      title={user ? t("edit") : t("add")}
      description={user ? t("editDescription") : t("addDescription")}
      maxWidth="md"
    >
      {/* Keyed so each open starts from the right values. */}
      {open ? (
        <UserForm key={user?.id ?? "new"} user={user} onDone={onClose} />
      ) : null}
    </GlobalModal>
  );
}

function UserForm({
  user,
  onDone,
}: {
  user?: User | null;
  onDone: () => void;
}) {
  const t = useTranslations("Users");
  const tv = useTranslations("Validation");
  const tCommon = useTranslations("Common");

  const { control, handleSubmit, setError } = useForm<UserFormValues>({
    resolver: zodResolver(createUserFormSchema(tv)),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      role: user?.role ?? "viewer",
      status: user?.status ?? "invited",
    },
  });

  const save = useSaveUser(user?.id, {
    successMessage: user ? t("updated") : t("created"),
    setError,
    onSuccess: onDone,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => save.mutate(values))}
      className="grid gap-4 sm:grid-cols-2"
    >
      <CustomInput
        name="name"
        control={control}
        label={t("name")}
        required
        placeholder="Jane Cooper"
        className="sm:col-span-2"
        additionalPropsInput={{ autoComplete: "name" }}
      />
      <CustomInput
        name="email"
        control={control}
        label={t("email")}
        required
        type="email"
        placeholder="jane@example.com"
        className="sm:col-span-2"
        additionalPropsInput={{ autoComplete: "email" }}
      />
      <CustomSelectControlled
        name="role"
        control={control}
        label={t("role")}
        required
        options={USER_ROLES.map((r) => ({ label: t(`roles.${r}`), value: r }))}
      />
      <CustomSelectControlled
        name="status"
        control={control}
        label={t("status")}
        required
        options={USER_STATUSES.map((s) => ({
          label: t(`statuses.${s}`),
          value: s,
        }))}
      />
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button type="button" variant="outline" onClick={onDone}>
          {tCommon("cancel")}
        </Button>
        <Button
          type="submit"
          loading={save.isPending}
          loadingText={t("saving")}
        >
          {t("save")}
        </Button>
      </div>
    </form>
  );
}
