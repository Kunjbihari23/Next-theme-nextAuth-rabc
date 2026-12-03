import "server-only";
import { NextResponse } from "next/server";
import { toApiError } from "@/lib/api/errors";

/** Turns any backend failure into the JSON error shape the browser client reads. */
export function authErrorResponse(error: unknown) {
  const apiError = toApiError(error);
  return NextResponse.json(
    {
      message: apiError.message,
      code: apiError.code,
      errors: apiError.fieldErrors,
    },
    { status: apiError.status || 502 },
  );
}
