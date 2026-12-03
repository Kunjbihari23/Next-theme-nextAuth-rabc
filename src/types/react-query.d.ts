import "@tanstack/react-query";
import type { EnhancedError } from "@/types";

/** Every query/mutation error is the axios client's EnhancedError. */
declare module "@tanstack/react-query" {
  interface Register {
    defaultError: EnhancedError;
  }
}
