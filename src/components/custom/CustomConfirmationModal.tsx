import React from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

const SIZE_CLASS = {
  md: "w-[min(100%-2rem,28rem)] max-w-md",
  lg: "w-[min(100%-2rem,32rem)] max-w-lg",
  xl: "w-[min(100%-2rem,36rem)] max-w-xl",
} as const;

const CustomConfirmationModal = ({
  isOpen = false,
  onClose,
  title,
  contentText,
  extraItemText = "",
  ConfirmText,
  onConfirm,
  loadingText,
  loading = false,
  confirmDisabled = false,
  confirmVariant = "destructive",
  titleClassName = "",
  size = "lg",
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string | React.ReactNode;
  contentText: string | React.ReactNode;
  extraItemText?: string;
  ConfirmText?: string;
  loading?: boolean;
  loadingText?: string;
  /** Block confirm until preconditions met (e.g. credit quote loaded). */
  confirmDisabled?: boolean;
  confirmVariant?: "destructive" | "default";
  onConfirm: () => void;
  titleClassName?: string;
  size?: keyof typeof SIZE_CLASS;
}) => {
  const t = useTranslations("CustomConfirmationModal");
  const tCommon = useTranslations("Common");
  const resolvedContentText = contentText ?? t("defaultContent");
  const resolvedConfirmText = ConfirmText ?? t("confirm");
  const resolvedLoadingText = loadingText ?? t("confirming");

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          "max-h-[90vh] gap-0 overflow-hidden",
          SIZE_CLASS[size],
          "border-dialog-border bg-dialog/98 p-0 text-dialog-foreground shadow-xl",
        )}
      >
        <div className="relative flex min-w-0 items-start justify-between gap-3 border-b border-border/70 px-5 pb-4 pt-6 sm:px-6">
          <div className="dialog-top-accent absolute inset-x-0 top-0 h-16" />
          <DialogTitle
            className={cn(
              "relative min-w-0 flex-1 text-balance break-words text-xl font-semibold tracking-tight text-foreground sm:text-2xl",
              titleClassName,
            )}
          >
            {title}
          </DialogTitle>

          <Button
            variant="default"
            size="icon"
            onClick={onClose}
            disabled={loading}
            className="relative h-10 w-10 shrink-0 rounded-full bg-primary text-primary-foreground shadow-[0_16px_30px_var(--brand-glow)] hover:bg-primary/92"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="min-w-0 px-5 py-5 text-left text-sm leading-6 break-words text-muted-foreground sm:px-6">
          {resolvedContentText}
          {extraItemText ? <> {extraItemText}</> : null}
        </div>

        <div className="border-t border-border/70 p-4">
          <DialogFooter className="flex w-full min-w-0 flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              disabled={loading}
              onClick={onClose}
              className="h-10 w-full rounded-xl px-6 sm:w-auto"
            >
              {tCommon("cancel")}
            </Button>
            <Button
              variant={confirmVariant}
              className="h-10 w-full rounded-xl px-6 font-semibold whitespace-normal sm:w-auto sm:max-w-[16rem]"
              onClick={onConfirm}
              disabled={confirmDisabled || loading}
              loading={loading}
              loadingText={resolvedLoadingText}
            >
              {resolvedConfirmText}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CustomConfirmationModal;
