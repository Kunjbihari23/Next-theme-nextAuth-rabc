"use client";

import React from "react";
import { Loader2 } from "lucide-react";

interface LoaderProps {
  message?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap: Record<NonNullable<LoaderProps["size"]>, string> = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-8 w-8",
};

export default function Loader({
  message = "Loading...",
  size = "lg",
  className = "",
}: LoaderProps) {
  return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="text-center">
        <Loader2
          className={`mx-auto ${sizeMap[size]} animate-spin text-muted-foreground ${className}`}
        />
        <span className="sr-only">{message}</span>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}
