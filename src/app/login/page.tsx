import AuthLayoutLogin from "@/components/auth/AuthLayoutLogin";
import LoginForm from "@/components/auth/LoginForm";

const page = () => {
  return (
    <AuthLayoutLogin>
      <LoginForm />
    </AuthLayoutLogin>
  );
};

export default page;
