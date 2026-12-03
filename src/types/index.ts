import type { AxiosRequestConfig } from "axios";

export interface ErrorResponse {
  message?: string;
  error?: string;
  /** DRF's universal error key. Every APIException lands here - a plain string
   * for most, or an object when the exception carries structured context (e.g.
   * an insufficient-credits 402 with the required/available breakdown). */
  detail?: string | Record<string, unknown>;
  /** Flat or nested field errors - strings, string[], or nested objects. */
  errors?: Record<string, unknown> | unknown[];
  status_code?: number;
  code?: string;
  success?: boolean;
  /** Structured payload some errors carry. */
  data?: Record<string, unknown>;
}

/** Non-blocking advisory from a successful mutation (create/publish, etc.). */
export interface ApiWarning {
  code?: string;
  field?: string;
  detail?: string;
  [key: string]: unknown;
}

export interface ApiResponse<T = unknown> {
  status_code: number;
  /** Some backends send camelCase. */
  statusCode?: number;
  message: string;
  data: T;
  success: boolean;
  error?: boolean;
  meta?: Record<string, unknown>;
  errors?: Record<string, unknown> | unknown[];
  warnings?: ApiWarning[];
}

export interface AxiosErrorConfig {
  url?: string;
  method?: string;
  data?: string;
  baseURL?: string;
  timeout?: number;
  headers?: Record<string, unknown>;
}

export interface EnhancedError extends Error {
  status_code?: number;
  messageCode?: string;
  code?: string;
  status?: number;
  errors?: Record<string, unknown> | unknown[];
  response?: {
    data?: ErrorResponse;
    status?: number;
    statusText?: string;
  };
  config?: AxiosErrorConfig;
  request?: unknown;
}

export interface AppRequestConfig<D = unknown> extends AxiosRequestConfig<D> {
  /**
   * Skip attaching the Authorization header (public endpoints: login, forgot
   * password, reset password).
   */
  skipAuth?: boolean;
  /**
   * Skip promoting this failure to the in-layout access error page (background
   * refreshes, health checks, etc.).
   */
  skipAccessErrorPage?: boolean;
  /**
   * Internal, set by the axios request interceptor: the page path the request
   * was sent from. A failure that lands after the user has left that page is
   * not promoted to the access error page of the new one.
   */
  requestPagePath?: string;
}


export function isApiResponseSuccess(data: ApiResponse): boolean {
  const status = data.statusCode ?? data.status_code;
  const hasErrors = data.errors && Object.keys(data.errors).length > 0;

  if (data.error === true) return false;

  if (data.error === false && status) {
    return [200, 201, 202].includes(status) && !hasErrors;
  }

  return (
    (status === 200 ||
      status === 201 ||
      status === 202 ||
      data.success === true) &&
    !hasErrors
  );
}

