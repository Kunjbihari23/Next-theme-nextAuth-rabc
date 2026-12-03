"use client";

import { InlineStatusPage } from "@/components/common/StatusPageClient";
import Loader from "@/components/ui/Loader";
import { useAccessErrorStore } from "@/store/useAccessErrorStore";
import type { EnhancedError } from "@/types";
import {
  extractQueryErrorDescription,
  isIgnorableRequestError,
  resolveQueryErrorVariant,
} from "@/utils/access-error";

type QueryPageStateProps = {
  isLoading: boolean;
  isError: boolean;
  error: EnhancedError | null | undefined;
  data: unknown;
  onRetry?: () => void;
  loadingMessage?: string;
  children: React.ReactNode;
};

/**
 * Standard page-level query UI: loader, inline error, or content.
 * Defers to AccessErrorGate when the axios interceptor already promoted a GET failure.
 */
export function QueryPageState({
  isLoading,
  isError,
  error,
  data,
  onRetry,
  loadingMessage,
  children,
}: QueryPageStateProps) {
  const accessErrorVariant = useAccessErrorStore((state) => state.variant);

  if (accessErrorVariant) return null;

  if (isLoading) {
    return <Loader message={loadingMessage} />;
  }

  if (isError && error && !isIgnorableRequestError(error)) {
    const variant = resolveQueryErrorVariant(error);
    if (variant) {
      return (
        <InlineStatusPage
          variant={variant}
          description={extractQueryErrorDescription(error) ?? undefined}
          onRetry={onRetry}
        />
      );
    }
  }

  if (!data) {
    return (
      <InlineStatusPage
        variant="error"
        onRetry={onRetry}
      />
    );
  }

  return <>{children}</>;
}
