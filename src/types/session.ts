import type { Permission } from "@/config/permissions";

/** What the server shares with the client about the signed-in user. Never contains tokens. */
export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type Session = {
  user: SessionUser;
  permissions: Permission[];
};
