import { Suspense } from "react";

import AuthLayoutLogin from "@/components/auth/AuthLayoutLogin";
import ResetPasswordPage from "@/components/auth/ResetPassword";

export default function ResetPassword() {
  return (
    <AuthLayoutLogin>
      <Suspense fallback={null}>
        <ResetPasswordPage isResetPage={true} />
      </Suspense>
    </AuthLayoutLogin>
  );
}
