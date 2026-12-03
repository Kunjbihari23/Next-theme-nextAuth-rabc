import { USER_ROLES, USER_STATUSES } from "@/features/users/config";
import { z } from "zod";

/** Entity as the API returns it (parsed at the boundary). */
export const userSchema = z.object({
  id: z.coerce.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(USER_ROLES),
  status: z.enum(USER_STATUSES),
  createdAt: z.string(),
});
export type User = z.infer<typeof userSchema>;

export const usersPageSchema = z.object({
  data: z.array(userSchema),
  meta: z.object({ total: z.number(), page: z.number(), pageSize: z.number() }),
});
export type UsersPage = z.infer<typeof usersPageSchema>;

/** Pass useTranslations("Validation"). */
type Translate = (
  key: "required" | "email" | "maxLength",
  values?: { max: number },
) => string;

export const createUserFormSchema = (t: Translate) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, t("required"))
      .max(80, t("maxLength", { max: 80 })),
    email: z
      .string()
      .trim()
      .min(1, t("required"))
      .pipe(z.email(t("email"))),
    role: z.enum(USER_ROLES, { error: t("required") }),
    status: z.enum(USER_STATUSES, { error: t("required") }),
  });
export type UserFormValues = z.infer<ReturnType<typeof createUserFormSchema>>;
