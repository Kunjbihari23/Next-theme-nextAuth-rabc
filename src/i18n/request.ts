import { getRequestConfig } from "next-intl/server";
import messages from "@messages/en.json";

export const locales = ["en"] as const;
export type AppLocale = (typeof locales)[number];
export const defaultLocale: AppLocale = "en";

/**
 * One locale, no URL prefix. To add a language: add messages/<locale>.json,
 * list it in `locales`, and pick the locale here (cookie or Accept-Language).
 */
export default getRequestConfig(async () => ({
  locale: defaultLocale,
  messages,
}));
