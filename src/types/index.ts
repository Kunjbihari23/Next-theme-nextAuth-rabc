/* eslint-disable @typescript-eslint/no-explicit-any */

import { AccessToken, RefreshToken } from "@/utils/constants";

export interface ErrorResponse {
  message?: string | null;
  error?: string | boolean;
  errors?: Record<string, string[]>;
  status_code?: number;
  statusCode?: number;
  code?: string;
  success?: boolean;
  messageCode?: string;
}

export interface ApiResponse<T = any> {
  status_code?: number;
  statusCode?: number;
  message?: string | null;
  data: T;
  meta?: Record<string, unknown>;
  success?: boolean;
  error?: boolean;
  messageCode?: string;
  errors?: Record<string, string[]>;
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

export interface AxiosErrorConfig {
  url?: string;
  method?: string;
  data?: string;
  baseURL?: string;
  timeout?: number;
  headers?: Record<string, any>;
}

export interface EnhancedError extends Error {
  status_code?: number;
  messageCode?: string;
  code?: string;
  status?: number;
  errors?: Record<string, string[]>;
  response?: {
    data?: ErrorResponse;
    status?: number;
    statusText?: string;
  };
  config?: AxiosErrorConfig;
  request?: any;
}

export type TokenType = typeof AccessToken | typeof RefreshToken;
