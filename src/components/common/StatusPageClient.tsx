"use client";

import { useTranslations } from "next-intl";
import { StatusPageContent, type StatusPageVariant } from "./StatusPage";
import type { InlineStatusPageVariant } from "@/types/access-error";
import type { BoundaryError } from "@/hooks/use-error-boundary-report";

type StatusPageProps = {
  variant: StatusPageVariant;
  error?: BoundaryError;
  onRetry?: () => void;
};

type InlineStatusPageProps = {
  variant: InlineStatusPageVariant;
  description?: string;
  error?: BoundaryError;
  onRetry?: () => void;
};

function useStatusPageLabels(
  variant: StatusPageVariant,
  descriptionOverride?: string,
) {
  const t = useTranslations("ErrorPages");
  const tApp = useTranslations("App");

  const statusCodeByVariant: Record<StatusPageVariant, string> = {
    "not-found": t("notFoundCode"),
    forbidden: t("forbiddenCode"),
    "server-error": t("serverErrorCode"),
    error: t("errorCode"),
    "global-error": t("globalErrorCode"),
  };

  const titleByVariant: Record<StatusPageVariant, string> = {
    "not-found": t("notFoundTitle"),
    forbidden: t("forbiddenTitle"),
    "server-error": t("serverErrorTitle"),
    error: t("errorTitle"),
    "global-error": t("globalErrorTitle"),
  };

  const descriptionByVariant: Record<StatusPageVariant, string> = {
    "not-found": t("notFoundDescription"),
    forbidden: t("forbiddenDescription"),
    "server-error": t("serverErrorDescription"),
    error: t("errorDescription"),
    "global-error": t("globalErrorDescription"),
  };

  return {
    appName: tApp("name"),
    statusCode: statusCodeByVariant[variant],
    title: titleByVariant[variant],
    description: descriptionOverride?.trim() || descriptionByVariant[variant],
    goHome: t("goHome"),
    goLogin: t("goLogin"),
    tryAgain: t("tryAgain"),
    errorDetails: t("errorDetails"),
    copyDetails: t("copyDetails"),
    copied: t("copied"),
  };
}

export function StatusPage({ variant, error, onRetry }: StatusPageProps) {
  const labels = useStatusPageLabels(variant);

  return (
    <StatusPageContent
      variant={variant}
      labels={labels}
      error={error}
      onRetry={onRetry}
    />
  );
}

export function InlineStatusPage({
  variant,
  description,
  error,
  onRetry,
}: InlineStatusPageProps) {
  const labels = useStatusPageLabels(variant, description);

  return (
    <StatusPageContent
      variant={variant}
      labels={labels}
      layout="inline"
      error={error}
      onRetry={onRetry}
    />
  );
}
