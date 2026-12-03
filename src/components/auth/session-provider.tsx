"use client";

import { createContext, use, type ReactNode } from "react";
import type { Session } from "@/types/session";

const SessionContext = createContext<Session | null>(null);

/** Filled once by the dashboard layout from the DAL (server). Read-only on the client. */
export function SessionProvider({
  session,
  children,
}: {
  session: Session;
  children: ReactNode;
}) {
  return <SessionContext value={session}>{children}</SessionContext>;
}

export function useSession(): Session {
  const session = use(SessionContext);
  if (!session)
    throw new Error("useSession must be used inside <SessionProvider>");
  return session;
}
