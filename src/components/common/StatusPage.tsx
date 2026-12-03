"use client";

import CustomButton from "@/components/custom/CustomButton";
import { AppLogo } from "@/components/brand/AppLogo";
import {
  AlertTriangle,
  Home,
  LogIn,
  RefreshCw,
  SearchX,
  ShieldOff,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { BoundaryError } from "@/hooks/use-error-boundary-report";

export type StatusPageVariant =
  "not-found" | "error" | "global-error" | "forbidden" | "server-error";

export type { InlineStatusPageVariant } from "@/types/access-error";

export type StatusPageLabels = {
  appName: string;
  statusCode: string;
  title: string;
  description: string;
  goHome: string;
  goLogin: string;
  tryAgain: string;
  contactSupport?: string;
  errorDetails?: string;
  copyDetails?: string;
  copied?: string;
};

type StatusPageContentProps = {
  variant: StatusPageVariant;
  labels: StatusPageLabels;
  layout?: "full" | "inline";
  /** The caught error - shown collapsed so users can report the real cause. */
  error?: BoundaryError;
  onRetry?: () => void;
};

const variantConfig = {
  "not-found": {
    icon: SearchX,
    iconClassName: "text-primary",
    ringClassName: "ring-primary/15 bg-primary/10",
  },
  forbidden: {
    icon: ShieldOff,
    iconClassName: "text-rose-600 dark:text-rose-400",
    ringClassName: "ring-rose-500/15 bg-rose-500/10",
  },
  "server-error": {
    icon: AlertTriangle,
    iconClassName: "text-amber-600 dark:text-amber-400",
    ringClassName: "ring-amber-500/15 bg-amber-500/10",
  },
  error: {
    icon: AlertTriangle,
    iconClassName: "text-amber-600 dark:text-amber-400",
    ringClassName: "ring-amber-500/15 bg-amber-500/10",
  },
  "global-error": {
    icon: AlertTriangle,
    iconClassName: "text-destructive",
    ringClassName: "ring-destructive/15 bg-destructive/10",
  },
} as const;

function StatusPageActions({
  variant,
  labels,
  layout,
  onRetry,
  onGoHome,
  onGoLogin,
}: {
  variant: StatusPageVariant;
  labels: StatusPageLabels;
  layout: "full" | "inline";
  onRetry?: () => void;
  onGoHome: () => void;
  onGoLogin: () => void;
}) {
  const isInlineForbidden = layout === "inline" && variant === "forbidden";

  return (
    <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-center">
      {onRetry ? (
        <CustomButton
          type="button"
          variant="outline"
          className="w-full sm:w-auto sm:min-w-36"
          leftIcon={<RefreshCw className="h-4 w-4" />}
          label={labels.tryAgain}
          onClick={onRetry}
        />
      ) : null}
      <CustomButton
        type="button"
        className="w-full sm:w-auto sm:min-w-36"
        leftIcon={<Home className="h-4 w-4" />}
        label={labels.goHome}
        onClick={onGoHome}
      />
      {!isInlineForbidden ? (
        <CustomButton
          type="button"
          variant="outline"
          className="w-full sm:w-auto sm:min-w-36"
          leftIcon={<LogIn className="h-4 w-4" />}
          label={labels.goLogin}
          onClick={onGoLogin}
        />
      ) : null}
    </div>
  );
}

/** Collapsed message + digest. The digest matches the server log entry for server errors. */
function ErrorDetails({
  error,
  labels,
}: {
  error: BoundaryError;
  labels: StatusPageLabels;
}) {
  const [copied, setCopied] = useState(false);
  const details = [
    `${error.name}: ${error.message}`,
    error.digest ? `Digest: ${error.digest}` : null,
    typeof window !== "undefined" ? `Page: ${window.location.href}` : null,
    `Time: ${new Date().toISOString()}`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <details className="mx-auto mt-6 w-full max-w-md rounded-xl border border-border/60 bg-muted/30 text-left text-xs">
      <summary className="cursor-pointer px-3.5 py-2.5 font-medium text-muted-foreground select-none">
        {labels.errorDetails ?? "Error details"}
      </summary>
      <div className="space-y-2 border-t border-border/60 px-3.5 py-3">
        <pre className="max-h-40 overflow-auto font-mono text-[11px] leading-relaxed break-words whitespace-pre-wrap text-foreground/80">
          {details}
        </pre>
        <button
          type="button"
          className="cursor-pointer text-xs font-medium text-primary hover:underline"
          onClick={() => {
            void navigator.clipboard?.writeText(details).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            });
          }}
        >
          {copied
            ? (labels.copied ?? "Copied")
            : (labels.copyDetails ?? "Copy details")}
        </button>
      </div>
    </details>
  );
}

export function StatusPageContent({
  variant,
  labels,
  layout = "full",
  error,
  onRetry,
}: StatusPageContentProps) {
  const router = useRouter();
  const config = variantConfig[variant];
  const Icon = config.icon;
  const isInline = layout === "inline";

  const card = (
    <div
      className={
        isInline
          ? "mx-auto flex min-h-[min(68vh,42rem)] w-full max-w-2xl flex-col items-center justify-center px-2 py-10 text-center sm:px-4"
          : "panel-surface w-full max-w-lg rounded-4xl bg-card/86 px-6 py-8 text-center shadow-lg sm:px-10 sm:py-10"
      }
    >
      <div className="mx-auto mb-5 flex justify-center">
        <AppLogo withName />
      </div>

      <div
        className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl ring-1 ${config.ringClassName}`}
      >
        <Icon className={`h-8 w-8 ${config.iconClassName}`} aria-hidden />
      </div>

      <p className="text-3xl! font-semibold uppercase tracking-[0.24em] text-muted-foreground">
        {labels.statusCode}
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {labels.title}
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
        {labels.description}
      </p>

      <StatusPageActions
        variant={variant}
        labels={labels}
        layout={layout}
        onRetry={onRetry}
        onGoHome={() => router.push("/")}
        onGoLogin={() => router.push("/login")}
      />

      {error ? <ErrorDetails error={error} labels={labels} /> : null}
    </div>
  );

  if (isInline) {
    return card;
  }

  return (
    <div className="relative min-h-screen overflow-hidden auth-page-gradient">
      <div className="absolute inset-0 subtle-grid opacity-50" />
      <div className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
        {card}
      </div>
    </div>
  );
}
