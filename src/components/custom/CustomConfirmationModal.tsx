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

const CustomConfirmationModal = ({
  isOpen = false,
  onClose,
  title,
  contentText = "Are you sure you want to perform this action?",
  extraItemText = "",
  ConfirmText = "Confirm",
  confirmButtonVariant = "destructive",
  onConfirm,
  loadingText = "Confirming...",
  loading = false,
  titleClassName = "",
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string | React.ReactNode;
  contentText: string | React.ReactNode;
  extraItemText?: string;
  ConfirmText?: string;
  confirmButtonVariant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "link";
  loading?: boolean;
  loadingText?: string;
  onConfirm: () => void;
  titleClassName?: string;
}) => {
  if (!isOpen) return null;
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        showCloseButton={false}
        className="max-w-md max-h-[90vh] overflow-y-auto p-0 gap-0 bg-background border-border"
      >
        {/* Header */}
        <div className="p-6 pb-2 flex items-center justify-between">
          <DialogTitle className={cn("text-2xl font-bold", titleClassName)}>
            {title}
          </DialogTitle>

          <Button
            variant="default"
            size="icon"
            onClick={onClose}
            className="h-8 w-8 rounded-full"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        <div className="px-6 py-4 text-left text-muted-foreground">
          {contentText} {extraItemText}
        </div>

        <div className="flex items-center justify-end p-4">
          <DialogFooter className="flex flex-row items-center gap-2 sm:justify-end">
            <Button
              variant="outline"
              disabled={loading}
              onClick={onClose}
              className="h-10 px-6"
            >
              Cancel
            </Button>
            <Button
              variant={confirmButtonVariant}
              className="h-10 px-6 font-semibold"
              onClick={onConfirm}
              loading={loading}
              loadingText={loadingText}
            >
              {ConfirmText}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CustomConfirmationModal;
