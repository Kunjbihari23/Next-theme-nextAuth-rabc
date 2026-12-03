/** Stable identity for a picked File in the same session. */
export function filePickKey(file: File): string {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

export type MergePickedFilesResult = {
  files: File[];
  rejectedOversize: string[];
  rejectedOverLimit: number;
};

export function mergePickedFiles(
  current: File[],
  incoming: File[],
  options?: { multiple?: boolean; maxFiles?: number; maxBytes?: number },
): MergePickedFilesResult {
  const maxBytes = options?.maxBytes;
  const rejectedOversize: string[] = [];
  const sized = incoming.filter((file) => {
    if (maxBytes != null && file.size > maxBytes) {
      rejectedOversize.push(file.name);
      return false;
    }
    return true;
  });

  if (!options?.multiple) {
    const next = sized[0];
    return {
      files: next ? [next] : current,
      rejectedOversize,
      rejectedOverLimit: 0,
    };
  }

  const seen = new Set(current.map(filePickKey));
  const next = [...current];
  let rejectedOverLimit = 0;
  for (const file of sized) {
    const key = filePickKey(file);
    if (seen.has(key)) continue;
    if (options.maxFiles != null && next.length >= options.maxFiles) {
      rejectedOverLimit += 1;
      continue;
    }
    seen.add(key);
    next.push(file);
  }
  return { files: next, rejectedOversize, rejectedOverLimit };
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "-";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function bytesToMb(bytes: number): number {
  return Math.round((bytes / (1024 * 1024)) * 10) / 10;
}

export function getPickedFilePreviewType(
  file: File,
): "pdf" | "image" | null {
  const name = file.name.toLowerCase();
  if (file.type === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  if (
    file.type.startsWith("image/") ||
    /\.(jpe?g|png|webp|gif|svg)$/i.test(name)
  ) {
    return "image";
  }
  return null;
}

