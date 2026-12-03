import { ApiError, codeFromStatus, type ApiErrorCode, type FieldErrors } from "@/lib/api/errors";
import type { Paginated } from "@/types/api";

/**
 * ONE adapter for the backend response shape. Change this file (only) when your backend differs.
 *
 * Success:   { data: T, message?, meta? }  or plain JSON T
 * List:      { data: T[], meta: { total, page, pageSize } }  or { items, total, page, pageSize }
 * Error:     { message, code?, errors?: { field: string | string[] } }
 */

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function unwrap<T>(body: unknown): T {
  if (isRecord(body) && "data" in body) return body.data as T;
  return body as T;
}

function toNumber(value: unknown, fallback: number) {
  const n = typeof value === "string" ? Number(value) : value;
  return typeof n === "number" && Number.isFinite(n) ? n : fallback;
}

export function toPaginated<T>(body: unknown): Paginated<T> {
  const root =
    isRecord(body) && isRecord(body.data) && Array.isArray(body.data.items) ? body.data : body;
  if (isRecord(root)) {
    const items = Array.isArray(root.items)
      ? root.items
      : Array.isArray(root.data)
        ? root.data
        : null;
    if (items) {
      const meta = isRecord(root.meta) ? root.meta : root;
      return {
        items: items as T[],
        total: toNumber(meta.total, items.length),
        page: toNumber(meta.page, 1),
        pageSize: toNumber(meta.pageSize ?? meta.page_size, items.length),
      };
    }
  }
  if (Array.isArray(body)) {
    return { items: body as T[], total: body.length, page: 1, pageSize: body.length };
  }
  throw new ApiError({
    status: 200,
    code: "invalid_response",
    message: "Expected a list response",
  });
}

function readFieldErrors(value: unknown): FieldErrors | undefined {
  if (!isRecord(value)) return undefined;
  const entries = Object.entries(value).flatMap(([field, messages]): [string, string][] => {
    const first = Array.isArray(messages) ? messages[0] : messages;
    return typeof first === "string" ? [[field, first]] : [];
  });
  return entries.length ? Object.fromEntries(entries) : undefined;
}

const KNOWN_CODES = new Set<ApiErrorCode>([
  "bad_request",
  "unauthorized",
  "forbidden",
  "not_found",
  "conflict",
  "validation",
  "rate_limited",
  "server",
]);

export function errorFromBody(status: number, body: unknown): ApiError {
  const record = isRecord(body) ? body : {};
  const rawCode = typeof record.code === "string" ? record.code : undefined;
  const code =
    rawCode && KNOWN_CODES.has(rawCode as ApiErrorCode)
      ? (rawCode as ApiErrorCode)
      : codeFromStatus(status);
  const message =
    typeof record.message === "string"
      ? record.message
      : typeof body === "string" && body
        ? body
        : `HTTP ${status}`;
  return new ApiError({ status, code, message, fieldErrors: readFieldErrors(record.errors) });
}
