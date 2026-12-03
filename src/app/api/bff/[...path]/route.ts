import type { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/api/backend";

type Context = RouteContext<"/api/bff/[...path]">;

async function handle(request: NextRequest, context: Context) {
  return proxyToBackend(request, (await context.params).path);
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
