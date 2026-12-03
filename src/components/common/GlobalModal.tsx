"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { X } from "lucide-react";
import CustomButton from "@/components/custom/CustomButton";
import { cn } from "@/lib/utils";
import { useDocumentPreviewStore } from "@/store/DocumentPreviewStore";
import { GlobalModalProps } from "@/components/custom/types";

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

function shouldIgnoreCloseFromPreview() {
  const { isOpen, suppressParentCloseUntil } =
    useDocumentPreviewStore.getState();
  return isOpen || Date.now() < suppressParentCloseUntil;
}

export function GlobalModal({
  isOpen,
  onClose,
  title,
  description,
  icon,
  children,
  maxWidth = "md",
  loading = false,
  cardContentClassName = "",
  titleClassName,
  blockCloseWhileLoading = false,
  blockClose = false,
  closeOnOutsideClick = true,
  elevated = false,
  compact = false,
  footer,
}: GlobalModalProps) {
  const dismissBlocked = blockClose || (loading && blockCloseWhileLoading);

  const handleOpenChange = (open: boolean) => {
    if (open) return;
    if (dismissBlocked) return;
    if (shouldIgnoreCloseFromPreview()) return;
    onClose();
  };

  const preventOutside = (event: Event) => {
    // Dev modal playground sits outside the dialog; using it must not close it.
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest("[data-modal-playground]")
    ) {
      event.preventDefault();
      return;
    }
    if (
      dismissBlocked ||
      !closeOnOutsideClick ||
      shouldIgnoreCloseFromPreview()
    ) {
      event.preventDefault();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName={elevated ? "z-60" : undefined}
        className={cn(
          "w-full max-h-[calc(100dvh-2rem)] flex flex-col gap-0 overflow-hidden border-dialog-border bg-dialog/98 p-0 text-dialog-foreground shadow-xl sm:max-h-[calc(100vh-4rem)]",
          elevated && "z-60",
          maxWidthClasses[maxWidth]!,
        )}
        onPointerDownOutside={preventOutside}
        onFocusOutside={preventOutside}
        onInteractOutside={preventOutside}
      >
        <div
          className={cn(
            "relative shrink-0 border-b border-border/70",
            compact
              ? "px-5 pb-3 pt-4 sm:px-6"
              : "px-6 pb-4 pt-5 sm:px-7 sm:pb-5 sm:pt-6",
          )}
        >
          <div
            className={cn(
              "dialog-top-accent absolute inset-x-0 top-0",
              compact ? "h-14" : "h-20",
            )}
          />
          <div
            className={cn(
              "relative",
              compact ? "pr-14" : "pr-16",
              icon && "flex items-center gap-3.5",
            )}
          >
            {icon ? <div className="shrink-0">{icon}</div> : null}
            <div className={cn(icon && "min-w-0 flex-1")}>
              <DialogTitle
                className={cn(
                  "font-semibold tracking-tight text-foreground",
                  compact ? "text-lg sm:text-xl" : "text-[24px]",
                  titleClassName,
                )}
              >
                {title}
              </DialogTitle>
              {description && (
                <DialogDescription
                  className={cn(
                    "max-w-2xl text-muted-foreground",
                    compact
                      ? "mt-1 text-xs leading-5"
                      : "mt-2 text-sm leading-6",
                    icon && "mt-0.5",
                  )}
                >
                  {description}
                </DialogDescription>
              )}
            </div>
          </div>

          <CustomButton
            type="button"
            variant="default"
            size="icon"
            // Keep focus in the active field so its blur doesn't validate on close.
            onMouseDown={(e) => e.preventDefault()}
            onClick={onClose}
            disabled={loading || blockClose}
            aria-label="Close"
            className={cn(
              "absolute rounded-full bg-primary text-primary-foreground shadow-[0_16px_30px_var(--brand-glow)] hover:bg-primary/92 dark:bg-primary dark:text-primary-foreground",
              compact ? "right-4 top-3.5 h-9 w-9" : "right-5 top-5 h-11 w-11",
            )}
          >
            <X className="h-4 w-4" aria-hidden />
          </CustomButton>
        </div>

        <div
          className={cn(
            "global-modal-scroll min-h-0 overflow-y-auto",
            compact
              ? "flex-initial px-5 py-3 sm:px-6 sm:py-3.5"
              : "flex-1 px-6 py-5 sm:px-7 sm:py-6",
            cardContentClassName,
          )}
        >
          {children}
        </div>

        {footer ? (
          <div
            className={cn(
              "shrink-0 border-t border-border/70 bg-dialog/98",
              compact ? "px-5 py-2.5 sm:px-6" : "px-6 py-3 sm:px-7 sm:py-3.5",
            )}
          >
            {footer}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
