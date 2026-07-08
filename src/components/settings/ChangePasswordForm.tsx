"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Lock } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import CustomInput from "@/components/custom/CustomInput";
import { Button } from "@/components/ui/button";
import { useChangePassword } from "@/service/auth/auth.hook";
import { passwordSchema } from "@/utils/zod/password";

const changePasswordSchema = z
  .object({
    old_password: z.string().min(1, "Please enter your current password"),
    new_password: passwordSchema("New password"),
    confirm_new_password: passwordSchema("Confirm new password"),
  })
  .refine((data) => data.new_password === data.confirm_new_password, {
    message: "Passwords don't match",
    path: ["confirm_new_password"],
  });

type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

type ChangePasswordPayload = {
  old_password: string;
  new_password: string;
};

const ChangePassword = () => {
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { control, handleSubmit, setError, reset } =
    useForm<ChangePasswordFormValues>({
      resolver: zodResolver(changePasswordSchema),
      defaultValues: {
        old_password: "",
        new_password: "",
        confirm_new_password: "",
      },
    });

  const { mutate: changePassword, isPending } = useChangePassword({
    onSuccess: () => reset(),
    setError,
  });

  const onSubmit = (data: ChangePasswordFormValues) => {
    const payload: ChangePasswordPayload = {
      old_password: data.old_password,
      new_password: data.new_password,
    };
    changePassword({ id: "", data: payload });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <CustomInput
        name="old_password"
        control={control}
        label="Current Password"
        placeholder="••••••••"
        icon={<Lock className="w-5 h-5" />}
        extraItem={
          showOldPassword ? (
            <EyeOff className="w-4 h-4" />
          ) : (
            <Eye className="w-4 h-4" />
          )
        }
        type={showOldPassword ? "text" : "password"}
        extraItemClick={() => setShowOldPassword(!showOldPassword)}
      />

      <CustomInput
        name="new_password"
        control={control}
        label="New Password"
        placeholder="••••••••"
        icon={<Lock className="w-5 h-5" />}
        extraItem={
          showNewPassword ? (
            <EyeOff className="w-4 h-4" />
          ) : (
            <Eye className="w-4 h-4" />
          )
        }
        type={showNewPassword ? "text" : "password"}
        extraItemClick={() => setShowNewPassword(!showNewPassword)}
      />

      <CustomInput
        name="confirm_new_password"
        control={control}
        label="Confirm New Password"
        placeholder="••••••••"
        icon={<Lock className="w-5 h-5" />}
        disablePaste
        extraItem={
          showConfirmPassword ? (
            <EyeOff className="w-4 h-4" />
          ) : (
            <Eye className="w-4 h-4" />
          )
        }
        type={showConfirmPassword ? "text" : "password"}
        extraItemClick={() => setShowConfirmPassword(!showConfirmPassword)}
      />

      <div className="flex justify-end pt-2">
        <Button
          type="submit"
          loading={isPending}
          loadingText="Changing..."
          className="font-semibold"
        >
          Change Password
        </Button>
      </div>
    </form>
  );
};

export default ChangePassword;
