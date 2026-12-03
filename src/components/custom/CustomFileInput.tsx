"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FileText, Paperclip, Upload, X } from "lucide-react";
import { useTranslations } from "next-intl";
import CustomButton from "@/components/custom/CustomButton";
import { cn } from "@/lib/utils";
import { useDocumentPreviewStore } from "@/store/DocumentPreviewStore";
import { FormFieldLabel } from "./FormFieldLabel";
import {
  bytesToMb,
  filePickKey,
  formatFileSize,
  getPickedFilePreviewType,
  mergePickedFiles,
} from "./merge-picked-files";
import type { CustomFileInputProps } from "./types";

export function CustomFileInput({
  id,
  name,
  label,
  hint,
  required,
  multiple = false,
  accept,
  disabled = false,
  value = [],
  onChange,
  error,
  className,
  maxFiles,
  maxBytes,
}: CustomFileInputProps) {
  const t = useTranslations("Common");
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  const blobUrlsRef = useRef<Map<string, string>>(new Map());
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const openPreview = useDocumentPreviewStore((state) => state.openPreview);

  const files = value;
  const currentError = localError || error;
  const maxMb = maxBytes != null ? bytesToMb(maxBytes) : undefined;
  const limitHint =
    hint ??
    (maxFiles != null && maxMb != null
      ? files.length > 0
        ? t("fileLimitCountHint", {
            count: files.length,
            maxFiles,
            maxMb,
          })
        : t("fileLimitHint", { maxFiles, maxMb })
      : maxMb != null
        ? t("fileLimitSizeHint", { maxMb })
        : null);

  const describedBy =
    [limitHint ? hintId : null, currentError ? errorId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const applyIncoming = (incoming: File[]) => {
    if (disabled || incoming.length === 0) return;
    const result = mergePickedFiles(files, incoming, {
      multiple,
      maxFiles,
      maxBytes,
    });
    onChange(result.files);
    if (result.rejectedOversize.length && maxMb != null) {
      setLocalError(
        t("fileTooLarge", {
          name: result.rejectedOversize[0],
          maxMb,
        }),
      );
    } else if (result.rejectedOverLimit && maxFiles != null) {
      setLocalError(t("tooManyFiles", { maxFiles }));
    } else {
      setLocalError(null);
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const removeAt = (index: number) => {
    if (disabled) return;
    setLocalError(null);
    onChange(files.filter((_, i) => i !== index));
    if (inputRef.current) inputRef.current.value = "";
  };

  const blobUrlFor = (file: File) => {
    const key = filePickKey(file);
    const existing = blobUrlsRef.current.get(key);
    if (existing) return existing;
    const url = URL.createObjectURL(file);
    blobUrlsRef.current.set(key, url);
    return url;
  };

  const previewFile = (file: File) => {
    const url = blobUrlFor(file);
    const kind = getPickedFilePreviewType(file);
    if (kind) {
      openPreview(url, kind, file.name);
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  useEffect(() => {
    const urls = blobUrlsRef.current;
    const live = new Set(files.map(filePickKey));
    const previewUrl = useDocumentPreviewStore.getState().fileUrl;
    for (const [key, url] of urls) {
      if (!live.has(key)) {
        if (url !== previewUrl) URL.revokeObjectURL(url);
        urls.delete(key);
      }
    }
  }, [files]);

  useEffect(() => {
    const urls = blobUrlsRef.current;
    return () => {
      const previewUrl = useDocumentPreviewStore.getState().fileUrl;
      for (const url of urls.values()) {
        if (url !== previewUrl) URL.revokeObjectURL(url);
      }
      urls.clear();
    };
  }, []);

  const dropPrompt = multiple ? t("dropFilesHint") : t("dropFileHint");
  const chooseLabel = multiple ? t("chooseFiles") : t("chooseFile");
  const canAddMore =
    !disabled &&
    (multiple
      ? maxFiles == null || files.length < maxFiles
      : files.length === 0);

  return (
    <div className={cn("space-y-2", className)}>
      <FormFieldLabel name={name} label={label} required={required} />

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          applyIncoming(Array.from(event.target.files ?? []));
        }}
      />

      {canAddMore ? (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            applyIncoming(Array.from(event.dataTransfer.files ?? []));
          }}
          className={cn(
            "flex min-h-11 flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-5 text-center transition-colors duration-200",
            "border-border/80 bg-muted/20",
            isDragging && "border-primary bg-primary/10",
            currentError && "border-destructive/60 bg-destructive/5",
            disabled && "pointer-events-none opacity-60",
          )}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-muted">
            <Upload className="size-4 text-muted-foreground" aria-hidden />
          </span>
          <p className="text-sm font-medium text-foreground">{dropPrompt}</p>
          <CustomButton
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            className="min-h-11"
            aria-describedby={describedBy}
            leftIcon={<Paperclip className="size-3.5" />}
            onClick={openPicker}
          >
            {chooseLabel}
          </CustomButton>
        </div>
      ) : null}

      {files.length > 0 ? (
        <ul className="space-y-1.5" aria-label={t("selectedFiles")}>
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
              className="flex min-h-11 items-center gap-2 rounded-xl border border-border/70 bg-card px-2.5 py-1.5"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <FileText className="size-4 text-primary" aria-hidden />
              </span>
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate text-sm font-medium text-foreground">
                  {file.name}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {formatFileSize(file.size)}
                </span>
              </span>
              <CustomButton
                type="button"
                variant="ghost"
                size="sm"
                className="min-h-11 shrink-0 px-3 text-xs font-medium text-primary hover:bg-primary hover:text-primary-foreground"
                aria-label={t("viewNamedFile", { name: file.name })}
                onClick={() => previewFile(file)}
              >
                {t("view")}
              </CustomButton>
              <CustomButton
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={disabled}
                className="size-11 shrink-0"
                aria-label={t("removeNamedFile", { name: file.name })}
                onClick={() => removeAt(index)}
              >
                <X className="size-4" />
              </CustomButton>
            </li>
          ))}
        </ul>
      ) : null}

      {limitHint ? (
        <p id={hintId} className="text-xs text-muted-foreground">
          {limitHint}
        </p>
      ) : null}
      {currentError ? (
        <p id={errorId} role="alert" className="text-xs text-destructive">
          {currentError}
        </p>
      ) : null}
    </div>
  );
}
