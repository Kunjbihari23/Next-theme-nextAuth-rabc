"use client";

import { StatusPage } from "@/components/common/StatusPageClient";
import { NextIntlClientProvider } from "next-intl";
import messages from "@messages/en.json";
import "./globals.css";

/** Replaces the root layout when it crashes, so it brings its own html and i18n. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <NextIntlClientProvider locale="en" messages={messages}>
          <StatusPage variant="global-error" error={error} onRetry={reset} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
