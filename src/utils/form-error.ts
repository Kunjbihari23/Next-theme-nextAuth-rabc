import { FieldValues, UseFormSetError, Path } from "react-hook-form";
import { EnhancedError } from "@/types";

/**
 * Handles API errors and maps them to React Hook Form fields.
 * This is a global solution to highlight fields with errors from the backend.
 *
 * @param error - The error object from the API call
 * @param setError - The setError function from useForm
 */
export const handleFormErrors = <T extends FieldValues>(
  error: EnhancedError,
  setError: UseFormSetError<T>,
) => {
  // If the error has field-specific errors
  if (error && error.errors) {
    Object.keys(error.errors).forEach((field) => {
      const messages = error.errors?.[field];
      if (Array.isArray(messages) && messages.length > 0) {
        setError(field as Path<T>, {
          type: "manual",
          message: messages[0], // Show the first error message
        });
      }
    });
    return true; // We handled field errors
  }

  // Fallback for some common structures if errors is inside response.data
  const backendErrors = error?.response?.data?.errors;
  if (backendErrors) {
    Object.keys(backendErrors).forEach((field) => {
      const messages = backendErrors[field];
      if (Array.isArray(messages) && messages.length > 0) {
        setError(field as Path<T>, {
          type: "manual",
          message: messages[0],
        });
      }
    });
    return true;
  }

  return false; // No field errors were found/handled
};
