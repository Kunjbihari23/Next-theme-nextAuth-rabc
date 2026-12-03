import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import API from "@/config/api/api";
import { backendJson } from "@/lib/api/backend";
import { authErrorResponse } from "@/lib/api/route-response";

const bodySchema = z.object({
  token: z.string().min(1).max(512),
  password: z.string().min(8).max(256),
});

export async function POST(request: NextRequest) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { message: "Invalid reset request", code: "validation" },
      { status: 422 },
    );
  try {
    await backendJson(API.auth.resetPassword, {
      method: "POST",
      body: parsed.data,
    });
    return NextResponse.json({ data: { ok: true } });
  } catch (error) {
    return authErrorResponse(error);
  }
}
