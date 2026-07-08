"use client";

import { X } from "lucide-react";
import { ReactNode } from "react";
import GlobalButton from "@/components/common/GlobalButton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface GlobalModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  maxWidth?:
    | "sm"
    | "md"
    | "lg"
    | "xl"
    | "2xl"
    | "3xl"
    | "4xl"
    | "5xl"
    | "6xl"
    | "7xl";
  cardContentClassName?: string;
  loading?: boolean;
}

const maxWidthClasses = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
  "7xl": "max-w-7xl",
};

export function GlobalModal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = "md",
  loading = false,
  cardContentClassName = "",
}: GlobalModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm pointer-events-none"
        onClick={onClose}
      />

      {/* Modal Content */}
      <Card
        className={`relative bg-card/95 backdrop-blur border border-border rounded-2xl shadow-xl w-full ${maxWidthClasses[maxWidth]} mx-4 gap-1!`}
      >
        {/* Close Button */}
        <GlobalButton
          variant="default"
          size="icon"
          onClick={onClose}
          disabled={loading}
          className="absolute top-4 right-4 rounded-full"
        >
          <X className="w-4 h-4" />
        </GlobalButton>

        <CardHeader>
          <h2 className="text-2xl font-bold text-foreground">{title}</h2>
          {description && (
            <p className="text-sm text-muted-foreground mb-2">{description}</p>
          )}
        </CardHeader>

        <CardContent className={cardContentClassName}>{children}</CardContent>
      </Card>
    </div>
  );
}
