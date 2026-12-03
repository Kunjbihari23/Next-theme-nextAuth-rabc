import type { ComponentPropsWithoutRef, SyntheticEvent } from "react";

const blockEvent = (event: SyntheticEvent) => event.preventDefault();

/** New password can't be copied out, so the confirm field is really retyped. */
export const NEW_PASSWORD_INPUT_PROPS: ComponentPropsWithoutRef<"input"> = {
  onCopy: blockEvent,
  onCut: blockEvent,
};

/** Confirm password must be typed: no paste, no dropped text. */
export const CONFIRM_PASSWORD_INPUT_PROPS: ComponentPropsWithoutRef<"input"> = {
  onPaste: blockEvent,
  onDrop: blockEvent,
};

const NON_NORMALIZED_INPUT_TYPES = new Set([
  "password",
  "number",
  "file",
  "hidden",
  "checkbox",
  "radio",
  "date",
  "datetime-local",
  "month",
  "week",
  "time",
  "color",
  "range",
]);

const PASSWORD_FIELD_PATTERN = /password/i;

export const PASSWORD_MAX_LENGTH = 100;

export function isPasswordFieldName(name: string): boolean {
  return PASSWORD_FIELD_PATTERN.test(name);
}

/** Passwords must not include whitespace characters. */
export function stripPasswordWhitespace(value: string): string {
  return value.replace(/\s/g, "");
}

/** Emails never contain whitespace - strip so paste/typos don't fail validation. */
export function normalizeEmailInput(value: string): string {
  return value.replace(/\s/g, "");
}

export function passwordHasWhitespace(value: string): boolean {
  return /\s/.test(value);
}

export function shouldBlockPasswordSpaceKey(key: string): boolean {
  return key === " ";
}

export function shouldNormalizeTextInput(type?: string): boolean {
  const normalizedType = (type ?? "text").toLowerCase();
  return !NON_NORMALIZED_INPUT_TYPES.has(normalizedType);
}

/** Prevent leading whitespace while typing in single-line fields. */
export function normalizeSingleLineInput(value: string): string {
  return value.replace(/^\s+/, "");
}

/** Remove leading and trailing whitespace (e.g. on blur). */
export function trimInputValue(value: string): string {
  return value.trim();
}
