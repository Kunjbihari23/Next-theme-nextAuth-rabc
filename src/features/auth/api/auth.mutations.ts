"use client";

import usePostData from "@/hooks/use-post-data";
import { AUTH_ROUTES } from "@/features/auth/api/auth.api";
import type {
  ChangePasswordValues,
  ForgotPasswordValues,
  LoginValues,
} from "@/features/auth/schemas/auth.schema";
import type { FieldValues, UseFormSetError } from "react-hook-form";

type Options<TForm extends FieldValues> = {
  setError?: UseFormSetError<TForm>;
  onSuccess?: () => void;
};

const asSetError = <T extends FieldValues>(setError?: UseFormSetError<T>) =>
  setError as UseFormSetError<FieldValues> | undefined;

export const useLogin = ({ setError, onSuccess }: Options<LoginValues>) =>
  usePostData<unknown, LoginValues>({
    url: AUTH_ROUTES.login,
    isShowMessage: false,
    setError: asSetError(setError),
    onSuccess,
  });

export const useLogout = () =>
  usePostData<unknown, Record<string, never>>({
    url: AUTH_ROUTES.logout,
    isShowMessage: false,
  });

export const useForgotPassword = ({
  setError,
  onSuccess,
}: Options<ForgotPasswordValues>) =>
  usePostData<unknown, ForgotPasswordValues>({
    url: AUTH_ROUTES.forgotPassword,
    isShowMessage: false,
    setError: asSetError(setError),
    onSuccess,
  });

export const useResetPassword = ({
  setError,
  onSuccess,
}: Options<{ password: string }>) =>
  usePostData<unknown, { token: string; password: string }>({
    url: AUTH_ROUTES.resetPassword,
    isShowMessage: false,
    setError: asSetError(setError),
    onSuccess,
  });

export const useChangePassword = ({
  setError,
  onSuccess,
}: Options<ChangePasswordValues>) =>
  usePostData<unknown, Omit<ChangePasswordValues, "confirmPassword">>({
    url: AUTH_ROUTES.changePassword,
    isShowMessage: false,
    setError: asSetError(setError),
    onSuccess,
  });
