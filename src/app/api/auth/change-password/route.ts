import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import API from "@/config/api/api";
import { backendJson } from "@/lib/api/backend";
import { authErrorResponse } from "@/lib/api/route-response";
import { getSession } from "@/lib/auth/dal";
import { ACCESS_COOKIE } from "@/lib/auth/session";

const bodySchema = z.object({
  currentPassword: z.string().min(1).max(256),
  newPassword: z.string().min(8).max(256),
});

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session)
    return NextResponse.json(
      { message: "Not signed in", code: "unauthorized" },
      { status: 401 },
    );
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { message: "Invalid password payload", code: "validation" },
      { status: 422 },
    );
  try {
    await backendJson(API.auth.changePassword, {
      method: "POST",
      body: parsed.data,
      accessToken: (await cookies()).get(ACCESS_COOKIE)?.value,
    });
    return NextResponse.json({ data: { ok: true } });
  } catch (error) {
    return authErrorResponse(error);
  }
}
