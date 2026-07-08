import { License } from "@/types/license";
import { z } from "zod";

const trimmedString = (label: string, min: number, max = 255) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

const indianMobileDigits = z
  .string()
  .trim()
  .min(1, "Phone number is required")
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");

/** India PIN: 6 digits, first digit 1–9 (not 0) */
const indianPostalCode = z
  .string()
  .trim()
  .transform((val) => val.replace(/\D/g, ""))
  .pipe(
    z
      .string()
      .min(1, "Postal code is required")
      .regex(
        /^[1-9]\d{5}$/,
        "Enter a valid 6-digit Indian PIN code (e.g. 400001)",
      ),
  );

const coerceRequiredNumber = (label: string, options?: { integer?: boolean }) =>
  z.preprocess(
    (val) => {
      if (val === "" || val === null || val === undefined) return undefined;
      const num = typeof val === "number" ? val : Number(val);
      return Number.isNaN(num) ? undefined : num;
    },
    z
      .number({ message: `${label} is required` })
      .min(1, `${label} must be at least 1`)
      .refine(
        (n) => !options?.integer || Number.isInteger(n),
        `${label} must be a whole number`,
      ),
  );

export const registerLicenseSchema = z.object({
  name: trimmedString("Name", 3, 100),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  phoneNumber: indianMobileDigits,
  address: trimmedString("Address", 3, 200),
  city: trimmedString("City", 2, 100),
  state: trimmedString("State", 2, 100),
  postalCode: indianPostalCode,
  userCount: coerceRequiredNumber("User count", { integer: true }),
  branchCount: coerceRequiredNumber("Branch count", { integer: true }),
  price: coerceRequiredNumber("Price"),
});

export const updateLicenseSchema = registerLicenseSchema.extend({
  isActive: z.enum(["true", "false"], {
    message: "Status is required",
  }),
});

export type RegisterLicenseFormValues = z.infer<typeof registerLicenseSchema>;
export type UpdateLicenseFormValues = z.infer<typeof updateLicenseSchema>;

export const formatIndianPhoneForApi = (digits: string) => `+91 ${digits}`;

export const parseIndianPhoneFromApi = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
};

export const mapLicenseToFormValues = (
  license: License,
): UpdateLicenseFormValues => ({
  name: license.name,
  email: license.email,
  phoneNumber: parseIndianPhoneFromApi(license.phoneNumber),
  address: license.address ?? "",
  city: license.city ?? "",
  state: license.state ?? "",
  postalCode: license.postalCode ?? "",
  userCount: license.userCount,
  branchCount: license.branchCount ?? 1,
  price: license.price,
  isActive: license.isActive ? "true" : "false",
});

export const licenseStatusOptions = [
  { label: "Active", value: "true" },
  { label: "Inactive", value: "false" },
] as const;
