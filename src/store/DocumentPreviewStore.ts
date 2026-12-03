import { create } from "zustand";

/**
 * Document preview hook point. The boilerplate ships no PDF/image viewer, so
 * openPreview opens the file in a new tab. To add an in-app viewer, render a
 * dialog from `isOpen` / `fileUrl` and set them here instead.
 */
export interface DocumentPreviewState {
  isOpen: boolean;
  fileUrl: string | null;
  fileType: "image" | "pdf" | null;
  title: string | null;
  /** Epoch ms - GlobalModal ignores dismiss until this (sibling Dialog race). */
  suppressParentCloseUntil: number;
  openPreview: (url: string, type?: "image" | "pdf", title?: string) => void;
  closePreview: () => void;
}

export const useDocumentPreviewStore = create<DocumentPreviewState>(() => ({
  isOpen: false,
  fileUrl: null,
  fileType: null,
  title: null,
  suppressParentCloseUntil: 0,
  openPreview: (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
  },
  closePreview: () => {},
}));
