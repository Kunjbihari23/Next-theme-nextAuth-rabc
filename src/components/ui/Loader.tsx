"use client";

import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface LoaderProps {
  message?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  variant?: "page" | "inline" | "table";
}

const wrapperMap: Record<NonNullable<LoaderProps["variant"]>, string> = {
  page: "flex min-h-dvh w-full items-center justify-center",
  inline: "flex items-center justify-center py-6",
  table: "flex items-center justify-center py-10",
};

const sizeMap: Record<NonNullable<LoaderProps["size"]>, string> = {
  sm: "size-4",
  md: "size-6",
  lg: "size-8",
};

export default function Loader({
  message = "Loading...",
  size = "lg",
  className = "",
  variant = "page",
}: LoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(wrapperMap[variant], className)}
    >
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Loader2 className={cn("animate-spin text-primary", sizeMap[size])} />
        {message && <p className="text-sm">{message}</p>}
      </div>
    </div>
  );
}
