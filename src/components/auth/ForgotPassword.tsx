"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import CustomInput from "@/components/custom/CustomInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import AuthLayoutLogin from "@/components/auth/AuthLayoutLogin";
import { useForgotPassword } from "@/service/auth/auth.hook";
import { AdminLoginPath } from "@/utils/constants";
import TopHeader from "./TopHeader";

// ----------------------------
// Zod Schema
// ----------------------------
const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

const ForgotPasswordPage = () => {
  const router = useRouter();

  const { control, handleSubmit, setError } = useForm<ForgotPasswordFormValues>(
    {
      resolver: zodResolver(forgotPasswordSchema),
      defaultValues: {
        email: "",
      },
    },
  );

  const onSuccessForgotPassword = () => {
    router.replace(AdminLoginPath);
  };

  const { mutate: forgotPassword, isPending } = useForgotPassword({
    onSuccess: onSuccessForgotPassword,
    setError,
  });

  const onSubmit = (data: ForgotPasswordFormValues) => {
    forgotPassword({ id: "", data });
  };

  return (
    <AuthLayoutLogin>
      <Card className="w-full rounded-2xl border bg-card/80 shadow-xl backdrop-blur supports-backdrop-filter:bg-card/70 gap-4 py-0">
        <CardHeader className="px-6 pt-5 pb-0">
          <TopHeader />
          <div className="mt-3">
            <Link
              href={AdminLoginPath}
              className="text-primary text-sm inline-flex items-center gap-2 hover:text-primary/85"
            >
              <ArrowLeft className="h-5 w-5" />
              Back to Sign in
            </Link>
          </div>
          <h2 className="mt-3 text-lg font-semibold text-foreground">
            Forgot password
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter your email to get a reset link.
          </p>
        </CardHeader>

        <CardContent className="px-6 pb-5">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <CustomInput
              name="email"
              control={control}
              label="Email"
              placeholder="you@example.com"
              icon={<Mail className="w-5 h-5" />}
              type="email"
              additionalPropsInput={{
                autoComplete: "email",
                inputMode: "email",
              }}
            />

            <Button
              type="submit"
              disabled={isPending}
              className="w-full h-10 font-semibold rounded-xl"
            >
              {isPending ? "Sending..." : "Send reset link"}
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              Remember your password?{" "}
              <Link
                href={AdminLoginPath}
                className="text-primary hover:underline font-medium"
              >
                Sign in
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </AuthLayoutLogin>
  );
};

export default ForgotPasswordPage;
