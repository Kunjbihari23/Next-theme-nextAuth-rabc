/* eslint-disable @typescript-eslint/no-explicit-any */
import API from "@/config/api/api";
import usePatchData from "@/hooks/use-patch-data";
import usePostData from "@/hooks/use-post-data";

const Login_URL = API.auth.login;
const Logout_URL = API.auth.logout;
const Change_password_URL = API.auth.changePassword;
const Forgot_password_URL = API.auth.forgotPassword;
const Reset_password_URL = API.auth.resetPassword;

export const useLoginUser = (props?: any) => {
  return usePostData({
    url: Login_URL,
    ...props,
  });
};

export const useLogoutUser = (props?: any) => {
  return usePostData({
    url: Logout_URL,
    ...props,
  });
};

export const useChangePassword = (props?: any) => {
  return usePostData({
    url: Change_password_URL,
    ...props,
  });
};

export const useResetPassword = (props?: any) => {
  return usePatchData({
    url: Reset_password_URL,
    ...props,
  });
};

export const useForgotPassword = (props?: any) => {
  return usePostData({
    url: Forgot_password_URL,
    ...props,
  });
};
