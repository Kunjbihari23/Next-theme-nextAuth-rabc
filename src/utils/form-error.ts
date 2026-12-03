import { FieldValues, UseFormSetError, Path } from "react-hook-form";
import { EnhancedError } from "@/types";

const SKIP_TOP_KEYS = new Set(["non_field_errors", "__all__"]);

export type FlattenedFieldError = {
  /** Dotted API path, e.g. `profile.phone`. */
  path: string;
  message: string;
};

/**
 * Walk any nested `errors` object from the API into leaf field messages.
 * Supports strings, string[], and objects/arrays of objects at any depth.
 */
export function flattenFieldErrors(
  errors: Record<string, unknown>,
  prefix = "",
): FlattenedFieldError[] {
  const out: FlattenedFieldError[] = [];

  for (const [key, value] of Object.entries(errors)) {
    const path = prefix ? `${prefix}.${key}` : key;

    if (typeof value === "string" && value.trim()) {
      out.push({ path, message: value.trim() });
      continue;
    }

    if (Array.isArray(value)) {
      const stringMsgs = value.filter(
        (item): item is string => typeof item === "string" && item.trim().length > 0,
      );
      if (stringMsgs.length === value.length && stringMsgs.length > 0) {
        out.push({ path, message: stringMsgs.map((m) => m.trim()).join(", ") });
        continue;
      }

      value.forEach((item, index) => {
        if (typeof item === "string" && item.trim()) {
          out.push({ path, message: item.trim() });
          return;
        }
        if (item && typeof item === "object" && !Array.isArray(item)) {
          out.push(
            ...flattenFieldErrors(
              item as Record<string, unknown>,
              `${path}.${index}`,
            ),
          );
        }
      });
      continue;
    }

    if (value && typeof value === "object") {
      out.push(...flattenFieldErrors(value as Record<string, unknown>, path));
    }
  }

  return out;
}

/**
 * Form field paths to try for one API error path.
 * `profile.phone` → `profile.phone`, `phone`
 * `user.email` → `user.email`, `email`
 * `parents.0.email` → `parents.0.email`, `0.email` (extra harmless if unused)
 */
export function formFieldCandidates(apiPath: string): string[] {
  const parts = apiPath.split(".").filter(Boolean);
  if (parts.length === 0) return [];

  const candidates: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    candidates.push(parts.slice(i).join("."));
  }
  return candidates;
}

/**
 * Handles API errors and maps them to React Hook Form fields.
 * Nested wrappers (`profile.phone`) also attach to leaf keys (`phone`)
 * so flat forms and nested forms both light up.
 */
export const handleFormErrors = <T extends FieldValues>(
  error: EnhancedError,
  setError: UseFormSetError<T>,
) => {
  const applyFieldErrors = (errors: Record<string, unknown> | undefined) => {
    if (!errors || typeof errors !== "object" || Array.isArray(errors)) {
      return false;
    }

    const flattened = flattenFieldErrors(errors).filter(({ path }) => {
      const top = path.split(".")[0] ?? "";
      return !SKIP_TOP_KEYS.has(top);
    });
    if (!flattened.length) return false;

    const applied = new Set<string>();
    for (const { path, message } of flattened) {
      for (const candidate of formFieldCandidates(path)) {
        if (applied.has(candidate)) continue;
        applied.add(candidate);
        setError(candidate as Path<T>, {
          type: "manual",
          message,
        });
      }
    }
    return applied.size > 0;
  };

  if (
    error?.errors &&
    typeof error.errors === "object" &&
    !Array.isArray(error.errors) &&
    applyFieldErrors(error.errors as Record<string, unknown>)
  ) {
    return true;
  }

  const backendErrors = error?.response?.data?.errors;
  if (
    backendErrors &&
    typeof backendErrors === "object" &&
    !Array.isArray(backendErrors) &&
    applyFieldErrors(backendErrors as Record<string, unknown>)
  ) {
    return true;
  }

  return false;
};
