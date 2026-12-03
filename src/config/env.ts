import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

/**
 * The ONLY place that reads process.env. Import `env` everywhere else.
 * Server vars throw if read in the browser, so secrets cannot leak into client bundles.
 */
export const env = createEnv({
  server: {
    /** Real API base URL. Only the server talks to it (through the BFF). */
    BACKEND_URL: z.url(),
    SESSION_ACCESS_COOKIE: z.string().min(1).default("admin_at"),
    SESSION_REFRESH_COOKIE: z.string().min(1).default("admin_rt"),
  },
  client: {
    /** "true" shows one-click test accounts on /login. Dev/demo only; never in production. */
    NEXT_PUBLIC_TEST_LOGIN: z.enum(["true", "false"]).default("false"),
  },
  shared: {
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
  },
  experimental__runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_TEST_LOGIN: process.env.NEXT_PUBLIC_TEST_LOGIN,
  },
  emptyStringAsUndefined: true,
  skipValidation: process.env.SKIP_ENV_VALIDATION === "true",
});
