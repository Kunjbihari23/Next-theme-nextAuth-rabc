"use client";

import { StatusPage } from "@/components/common/StatusPageClient";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <StatusPage variant="error" error={error} onRetry={reset} />;
}
