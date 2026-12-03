import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/dal";

export async function GET() {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ message: "Not signed in", code: "unauthorized" }, { status: 401 });
  return NextResponse.json({ data: session }, { headers: { "Cache-Control": "no-store" } });
}
