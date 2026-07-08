"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Lock } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import CustomInput from "@/components/custom/CustomInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useResetPassword } from "@/service/auth/auth.hook";
import { AdminLoginPath } from "@/utils/constants";
import { getResetPasswordTokenFromSearchParams } from "@/utils/reset-password-token";
import { passwordSchema } from "@/utils/zod/password";
import TopHeader from "./TopHeader";

const resetPasswordSchema = z
  .object({
    password: passwordSchema("New password"),
    confirm_password: passwordSchema("Confirm new password"),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords don't match",
    path: ["confirm_password"],
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

const ResetPasswordPage = ({ isResetPage }: { isResetPage: boolean }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Email link: /reset-password?token=...&type=reset → API: .../reset-password/:token
  const token = getResetPasswordTokenFromSearchParams(searchParams);

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { control, handleSubmit, setError } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirm_password: "",
    },
  });

  const onSuccessResetPassword = () => {
    router.replace(AdminLoginPath);
  };

  const { mutate: resetPassword, isPending } = useResetPassword({
    onSuccess: onSuccessResetPassword,
    setError,
  });

  const onSubmit = (data: ResetPasswordFormValues) => {
    if (!token) {
      toast.error("Invalid reset link. Please request a new one.");
      return;
    }

    // `id` is substituted into API path `:token` (not sent as query param)
    resetPassword({
      id: token,
      data: { password: data.password },
    });
  };

  return (
    <Card className="border-none shadow-none w-full max-w-md gap-1!">
      <TopHeader />
      <CardHeader>
        <h2 className="text-2xl font-bold text-foreground text-center mb-2">
          {isResetPage ? "Reset Your Password" : "Set Your Password"}
        </h2>
        <p className="text-sm text-muted-foreground text-center">
          Enter your new password below
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        {!token && (
          <p className="text-sm text-red-500 text-center">
            Invalid or expired reset link. Please request a new password reset
            email.
          </p>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <CustomInput
            name="password"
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
            name="confirm_password"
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

          <Button
            type="submit"
            disabled={!token}
            loading={isPending}
            loadingText={isResetPage ? "Resetting..." : "Setting..."}
            className="w-full h-11 font-semibold rounded-xl"
          >
            {isResetPage ? "Reset Password" : "Set Password"}
          </Button>
        </form>

        {isResetPage && (
          <div className="text-center text-sm text-muted-foreground">
            Remember your password?{" "}
            <Link
              href={AdminLoginPath}
              className="text-primary hover:underline font-medium"
            >
              Back to Sign In
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ResetPasswordPage;
