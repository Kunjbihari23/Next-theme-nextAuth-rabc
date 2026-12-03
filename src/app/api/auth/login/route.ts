import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { loginWithPassword } from "@/lib/api/backend";
import { toApiError } from "@/lib/api/errors";
import { setSessionCookies } from "@/lib/auth/session";

const bodySchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(256),
  remember: z.boolean().optional().default(false),
});

export async function POST(request: NextRequest) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { message: "Invalid credentials payload", code: "validation" },
      { status: 422 },
    );
  try {
    const { remember, ...credentials } = parsed.data;
    const tokens = await loginWithPassword(credentials);
    const response = NextResponse.json({ data: { ok: true } });
    setSessionCookies(response.cookies, tokens, remember);
    return response;
  } catch (error) {
    const apiError = toApiError(error);
    const status = apiError.status || 502;
    return NextResponse.json(
      { message: apiError.message, code: apiError.code, errors: apiError.fieldErrors },
      { status },
    );
  }
}
