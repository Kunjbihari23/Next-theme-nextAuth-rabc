import type { InlineStatusPageVariant } from "@/types/access-error";
import type { AppRequestConfig, ApiResponse } from "@/types";
import axios from "axios";
import { getApiErrorMessage } from "@/utils/error-response";

export function isIgnorableRequestError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;

  return (
    axios.isCancel(error) ||
    error.code === "ERR_CANCELED" ||
    error.message?.toLowerCase() === "canceled"
  );
}

/** Maps a failed page-load GET to an in-layout status page variant. */
export function resolveAccessErrorVariant(
  status: number | undefined,
  method: string | undefined,
  config?: AppRequestConfig,
  error?: unknown,
): InlineStatusPageVariant | null {
  if (config?.skipAccessErrorPage) return null;
  if (error && isIgnorableRequestError(error)) return null;

  const normalizedMethod = (method ?? "GET").toUpperCase();
  if (normalizedMethod !== "GET") return null;

  if (status === 403) return "forbidden";
  if (status && status >= 500 && status < 600) return "server-error";

  if (axios.isAxiosError(error) && !status) {
    if (
      error.code === "ERR_NETWORK" ||
      error.code === "ECONNABORTED" ||
      error.code === "ERR_TIMEOUT" ||
      !error.response
    ) {
      return "error";
    }
  }

  return null;
}

export function extractAccessErrorDescription(
  data: ApiResponse | undefined,
): string | null {
  if (!data?.message?.trim()) return null;
  return data.message.trim();
}

export function resolveQueryErrorVariant(
  error: unknown,
): InlineStatusPageVariant | null {
  if (isIgnorableRequestError(error)) return null;

  if (axios.isAxiosError(error)) {
    const config = error.config as AppRequestConfig | undefined;
    const status =
      error.response?.status ??
      (error as { status_code?: number }).status_code;

    return resolveAccessErrorVariant(
      status,
      config?.method,
      config,
      error,
    );
  }

  return "error";
}

export function extractQueryErrorDescription(error: unknown): string | null {
  if (!axios.isAxiosError(error)) return null;

  const data = error.response?.data as ApiResponse | undefined;
  const fromEnvelope = extractAccessErrorDescription(data);
  if (fromEnvelope) return fromEnvelope;

  const message = getApiErrorMessage(error, "");
  return message.trim() || null;
}
