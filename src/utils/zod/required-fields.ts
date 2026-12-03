import { z } from "zod";

function isOptionalField(schema: z.ZodTypeAny): boolean {
  if (typeof schema.isOptional === "function" && schema.isOptional()) {
    return true;
  }

  return (
    schema instanceof z.ZodOptional ||
    schema instanceof z.ZodNullable ||
    schema instanceof z.ZodDefault
  );
}

function unwrapField(schema: z.ZodTypeAny): z.ZodTypeAny {
  let current: z.ZodTypeAny = schema;
  while (
    current instanceof z.ZodOptional ||
    current instanceof z.ZodNullable ||
    current instanceof z.ZodDefault
  ) {
    current = current.unwrap() as z.ZodTypeAny;
  }
  return current;
}

/** Collect dot-paths for fields that are not optional in a Zod object schema. */
export function getZodRequiredFields(
  schema: z.ZodTypeAny,
  prefix = "",
): Set<string> {
  const required = new Set<string>();
  const base = unwrapField(schema);

  if (!(base instanceof z.ZodObject)) {
    return required;
  }

  for (const [key, rawField] of Object.entries(base.shape)) {
    const field = rawField as z.ZodTypeAny;
    const path = prefix ? `${prefix}.${key}` : key;
    const inner = unwrapField(field);

    // Still walk nested object/array shapes when parent is optional/defaulted
    // (e.g. `parents: z.array(...).default([])`) so item required leaves get
    // asterisks via paths like `parents.relationship`.
    if (inner instanceof z.ZodObject) {
      getZodRequiredFields(inner, path).forEach((p) => required.add(p));
      continue;
    }

    if (inner instanceof z.ZodArray) {
      const element = unwrapField(inner.element as z.ZodTypeAny);
      if (element instanceof z.ZodObject) {
        getZodRequiredFields(element, path).forEach((p) => required.add(p));
      } else if (
        !isOptionalField(field) &&
        !isOptionalField(inner.element as z.ZodTypeAny)
      ) {
        required.add(path);
      }
      continue;
    }

    if (!isOptionalField(field)) {
      required.add(path);
    }
  }

  return required;
}

/** Match `branches.0.name` against schema path `branches.name`. */
export function isZodFieldRequired(
  requiredFields: Set<string>,
  fieldName: string,
): boolean {
  if (!fieldName) return false;
  if (requiredFields.has(fieldName)) return true;

  const normalized = fieldName
    .replace(/\.\d+\./g, ".")
    .replace(/\.\d+$/, "");

  return requiredFields.has(normalized);
}
