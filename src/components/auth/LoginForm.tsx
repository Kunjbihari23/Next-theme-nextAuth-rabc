"use client";
import CustomInput from "@/components/custom/CustomInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useLoginUser } from "@/service/auth/auth.hook";
import { LoginResponseData, useAuthStore } from "@/store/useAuthStore";
import { passwordSchema } from "@/utils/zod/password";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import TopHeader from "./TopHeader";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Please enter email")
    .email("Please enter a valid email address"),
  password: passwordSchema("Password"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const RenderPasswordFields = ({
  control,
  showPassword,
  setShowPassword,
}: {
  control: ReturnType<typeof useForm<LoginFormValues>>["control"];
  showPassword: boolean;
  setShowPassword: (value: boolean) => void;
}) => (
  <CustomInput
    name="password"
    control={control}
    label="Password"
    labelRight={
      <Link
        href="/forgot-password"
        className="text-sm text-primary hover:underline font-medium shrink-0"
      >
        Forgot Password?
      </Link>
    }
    placeholder="••••••••"
    icon={<Lock className="w-5 h-5" />}
    extraItem={
      showPassword ? (
        <EyeOff className="w-4 h-4" />
      ) : (
        <Eye className="w-4 h-4" />
      )
    }
    type={showPassword ? "text" : "password"}
    extraItemClick={() => setShowPassword(!showPassword)}
  />
);

const LoginForm = () => {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit, setError } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onChange",
  });

  const onSuccessLogin = (data: LoginResponseData) => {
    if (!data?.accessToken || !data?.user) return;

    login(
      {
        user: {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          profile_image: data.user.profile_image ?? null,
        },
        accessToken: data.accessToken,
      },
      false,
    );

    router.push("/");
  };

  const { mutate: loginUser, isPending: isLoginPending } = useLoginUser({
    onSuccess: onSuccessLogin,
    setError,
  });

  const onSubmit = (data: LoginFormValues) => {
    loginUser({ id: "", data });
  };

  return (
    <Card className="w-full rounded-2xl border bg-card/80 shadow-xl backdrop-blur supports-backdrop-filter:bg-card/70 gap-4 py-0">
      <CardHeader className="px-6 pt-5 pb-0">
        <TopHeader />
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

          <RenderPasswordFields
            control={control}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
          />

          <Button
            type="submit"
            loading={isLoginPending}
            loadingText="Processing..."
            className="w-full h-10 font-semibold rounded-xl"
          >
            Sign In
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default LoginForm;
