import { isZodFieldRequired } from "@/utils/zod/required-fields";
import { useFormRequiredFields } from "@/context/FormSchemaContext";

/** Resolve whether a field is required - explicit prop wins, then Zod schema context. */
export function useFieldRequired(
  fieldName: string | undefined,
  explicit?: boolean,
): boolean {
  const requiredFields = useFormRequiredFields();

  if (explicit !== undefined) return explicit;
  if (!fieldName || !requiredFields) return false;

  return isZodFieldRequired(requiredFields, fieldName);
}
