import { z } from "zod";

export const passwordSchema = (label: string) =>
  z
    .string()
    .min(1, { message: `Please enter ${label}` })
    .min(8, { message: `${label} must be at least 8 characters` })
    .max(100, { message: `${label} is too long` })
    .refine((val) => /[A-Z]/.test(val), {
      message: `${label} must contain an uppercase letter`,
    })
    .refine((val) => /[a-z]/.test(val), {
      message: `${label} must contain a lowercase letter`,
    })
    .refine((val) => /[0-9]/.test(val), {
      message: `${label} must contain a number`,
    })
    .refine((val) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(val), {
      message: `${label} must contain a special character`,
    });
