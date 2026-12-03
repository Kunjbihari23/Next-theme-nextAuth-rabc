import { z } from "zod";

/** Pass useTranslations("Validation"); keeps the factories testable without next-intl. */
type Translate = (
  key: "required" | "email" | "minLength" | "passwordsMatch",
  values?: { min: number },
) => string;

const email = (t: Translate) =>
  z
    .string()
    .trim()
    .min(1, t("required"))
    .pipe(z.email(t("email")));

/** Login only checks presence: never leak the password policy on sign-in. */
export const createLoginSchema = (t: Translate) =>
  z.object({
    email: email(t),
    password: z.string().min(1, t("required")),
    remember: z.boolean(),
  });

export const createForgotPasswordSchema = (t: Translate) =>
  z.object({ email: email(t) });

export const createResetPasswordSchema = (t: Translate) =>
  z
    .object({
      password: z.string().min(8, t("minLength", { min: 8 })),
      confirmPassword: z.string().min(1, t("required")),
    })
    .refine((v) => v.password === v.confirmPassword, {
      message: t("passwordsMatch"),
      path: ["confirmPassword"],
    });

export const createChangePasswordSchema = (t: Translate) =>
  z
    .object({
      currentPassword: z.string().min(1, t("required")),
      newPassword: z.string().min(8, t("minLength", { min: 8 })),
      confirmPassword: z.string().min(1, t("required")),
    })
    .refine((v) => v.newPassword === v.confirmPassword, {
      message: t("passwordsMatch"),
      path: ["confirmPassword"],
    });

export type LoginValues = z.infer<ReturnType<typeof createLoginSchema>>;
export type ForgotPasswordValues = z.infer<
  ReturnType<typeof createForgotPasswordSchema>
>;
export type ResetPasswordValues = z.infer<
  ReturnType<typeof createResetPasswordSchema>
>;
export type ChangePasswordValues = z.infer<
  ReturnType<typeof createChangePasswordSchema>
>;
