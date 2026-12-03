/**
 * The ONE error type of the app. Every failure (HTTP, network, abort, bad payload) becomes an
 * ApiError so UI code can switch on `code` and map `fieldErrors` onto forms.
 */
export type ApiErrorCode =
  | "bad_request"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "validation"
  | "rate_limited"
  | "server"
  | "network"
  | "aborted"
  | "invalid_response"
  | "unknown";

export type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly fieldErrors?: FieldErrors;

  constructor(init: {
    status: number;
    code: ApiErrorCode;
    message: string;
    fieldErrors?: FieldErrors;
  }) {
    super(init.message);
    this.name = "ApiError";
    this.status = init.status;
    this.code = init.code;
    this.fieldErrors = init.fieldErrors;
  }

  get isClientError() {
    return this.status >= 400 && this.status < 500;
  }
}

export function codeFromStatus(status: number): ApiErrorCode {
  if (status === 400) return "bad_request";
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  if (status === 422) return "validation";
  if (status === 429) return "rate_limited";
  if (status >= 500) return "server";
  return "unknown";
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function toApiError(error: unknown): ApiError {
  if (isApiError(error)) return error;
  if (error instanceof DOMException && error.name === "AbortError") {
    return new ApiError({ status: 0, code: "aborted", message: "Request aborted" });
  }
  if (error instanceof TypeError) {
    // fetch() rejects with TypeError when the network is down or CORS fails.
    return new ApiError({ status: 0, code: "network", message: error.message });
  }
  const message = error instanceof Error ? error.message : "Unknown error";
  return new ApiError({ status: 0, code: "unknown", message });
}
