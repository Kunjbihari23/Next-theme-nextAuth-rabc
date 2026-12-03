import { EnhancedError, ErrorResponse } from "@/types";

export const extractErrorInfo = (error: EnhancedError) => {
  const status = error.status ?? error.status_code ?? error.response?.status;
  const responseData = error.response?.data;
  const errorCode = error.code ?? error.messageCode;

  // Default error info
  let title = "Something went wrong";
  let description = "Please try again later";
  let duration = 5000;

  // Handle different types of errors
  if (status) {
    switch (status) {
      case 400:
        title = "Invalid Request";
        description =
          getValidationMessage(responseData) ??
          "Please check your input and try again";
        break;

      case 401:
        title = "Authentication Failed";
        description =
          getValidationMessage(responseData) ??
          responseData?.message ??
          "Please check your credentials and try again";
        break;

      case 402:
        title = "Payment Required";
        description =
          getValidationMessage(responseData) ??
          responseData?.message ??
          "Payment is required to continue";
        break;

      case 403:
        title = "Access Denied";
        description =
          getValidationMessage(responseData) ||
          "You don't have permission to perform this action";
        break;

      case 404:
        title = "Error";
        description =
          getValidationMessage(responseData) ??
          "Please check your input and try again";
        break;

      case 409:
        title = "Conflict";
        description =
          getValidationMessage(responseData) ??
          "This record was modified elsewhere. Reload and try again.";
        break;

      case 422:
        title = "Validation Error";
        description =
          getValidationMessage(responseData) ??
          "Please correct the high lighted fields";
        break;

      case 429:
        title = "Too Many Requests";
        description =
          getValidationMessage(responseData) ||
          "Please wait a moment before trying again";
        duration = 8000;
        break;

      case 500:
        title = "Server Error";
        description =
          "Our servers are experiencing issues. Please try again later";
        duration = 8000;
        break;

      case 502:
      case 503:
      case 504:
        title = "Service Unavailable";
        description =
          "The service is temporarily unavailable. Please try again later";
        duration = 8000;
        break;

      default:
        title = `Error ${status}`;
        description = responseData?.message ?? "An unexpected error occurred";
    }
  } else if (errorCode) {
    // Handle specific error codes
    switch (errorCode) {
      case "ERR_NETWORK":
        title = "Network Error";
        description = "Please check your internet connection and try again";
        duration = 6000;
        break;

      case "ECONNABORTED":
      case "ERR_TIMEOUT":
        title = "Request Timeout";
        description = "The request took too long. Please try again";
        duration = 6000;
        break;

      case "ERR_CANCELED":
        title = "Request Canceled";
        description = "The request was canceled";
        duration = 3000;
        break;

      case "ERR_BAD_REQUEST":
        title = "Bad Request";
        description =
          responseData?.message ?? "Please check your input and try again";
        break;

      default:
        title = "Request Failed";
        description =
          responseData?.message ?? error.message ?? "Please try again";
    }
  } else if (error.message) {
    // Fallback to error message
    title = "Error";
    description = error.message.includes("Network Error")
      ? "Please check your internet connection"
      : error.message;
  }

  return { title, description, duration };
};

/**
 * Single-line message for toasts - prefers API `message` / validation errors.
 */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!error) return fallback;

  const err = error as EnhancedError;
  const fromResponse = getValidationMessage(err.response?.data);
  if (fromResponse?.trim()) return fromResponse.trim();

  const genericMessages = new Set([
    "Unknown API error",
    "Failed to fetch data",
    "Error in response",
    "Failed to post data",
  ]);
  if (err.message?.trim() && !genericMessages.has(err.message.trim())) {
    return err.message.trim();
  }

  const { description } = extractErrorInfo(err);
  return description?.trim() || fallback;
}

function formatDependentsSummary(
  errors: Record<string, unknown>,
): string | null {
  const dependents = errors.dependents;
  if (!dependents || typeof dependents !== "object") return null;
  const parts = Object.entries(dependents as Record<string, unknown>)
    .map(([key, value]) => {
      const count = Number(value);
      if (Number.isNaN(count) || count <= 0) return null;
      const label = key.replace(/_/g, " ");
      return `${label} (${count})`;
    })
    .filter((line): line is string => Boolean(line));
  return parts.length ? parts.join(", ") : null;
}

function collectErrorStrings(value: unknown): string[] {
  if (typeof value === "string" && value.trim()) return [value.trim()];
  if (Array.isArray(value)) return value.flatMap(collectErrorStrings);
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).flatMap(
      collectErrorStrings,
    );
  }
  return [];
}

/** DRF returns `{"detail": "..."}` for every APIException, and `{"detail": {...}}`
 * when the exception carries structured context (the insufficient-credits 402
 * ships its credit breakdown that way). Without reading both shapes, a perfectly
 * good server-side message is replaced by a generic fallback. */
const detailMessage = (responseData: ErrorResponse): string | null => {
  const detail = responseData.detail;
  if (typeof detail === "string") return detail.trim() || null;
  if (detail && typeof detail === "object") {
    const nested = (detail as { detail?: unknown }).detail;
    if (typeof nested === "string" && nested.trim()) return nested.trim();
  }
  return null;
};

const GENERIC_API_MESSAGES = new Set([
  "error",
  "errors",
  "validation error",
  "invalid request",
  "bad request",
  "failed",
  "something went wrong",
]);

function isGenericApiMessage(message: string): boolean {
  return GENERIC_API_MESSAGES.has(message.trim().toLowerCase());
}

function messagesFromErrorsBag(errors: unknown): string | null {
  if (!errors) return null;
  if (Array.isArray(errors)) {
    const messages = collectErrorStrings(errors);
    return messages.length ? messages.join(", ") : null;
  }
  if (typeof errors === "object") {
    const dependentsSummary = formatDependentsSummary(
      errors as Record<string, unknown>,
    );
    if (dependentsSummary) return dependentsSummary;

    const messages = collectErrorStrings(errors);
    if (messages.length) return messages.join(", ");
  }
  return null;
}

const getValidationMessage = (responseData?: ErrorResponse): string | null => {
  if (!responseData) return null;

  // Nested field errors beat a generic envelope `message: "Error"`.
  const fromErrors = messagesFromErrorsBag(responseData.errors);
  if (fromErrors) return fromErrors;

  const base =
    responseData.message ?? responseData.error ?? detailMessage(responseData);
  if (base?.trim() && !isGenericApiMessage(base)) return base.trim();

  // DRF field errors often land at the top level: { bank_question_ids: "..." }.
  const metaKeys = new Set([
    "message",
    "error",
    "detail",
    "errors",
    "code",
    "status",
    "status_code",
    "success",
    "data",
  ]);
  const fieldMessages = Object.entries(responseData as Record<string, unknown>)
    .filter(([key]) => !metaKeys.has(key))
    .flatMap(([, value]) => collectErrorStrings(value));
  if (fieldMessages.length) return fieldMessages.join(", ");

  if (base?.trim()) return base.trim();

  return null;
};
