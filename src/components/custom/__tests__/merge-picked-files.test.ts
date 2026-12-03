import { describe, expect, it } from "vitest";
import {
  bytesToMb,
  formatFileSize,
  getPickedFilePreviewType,
  mergePickedFiles,
} from "@/components/custom/merge-picked-files";

function fakeFile(name: string, size = 10, lastModified = 1): File {
  return new File(["x".repeat(size)], name, { lastModified });
}

describe("mergePickedFiles", () => {
  it("replaces with a single file when multiple is off", () => {
    const next = mergePickedFiles(
      [fakeFile("a.pdf")],
      [fakeFile("b.pdf"), fakeFile("c.pdf")],
      { multiple: false },
    );
    expect(next.files.map((f) => f.name)).toEqual(["b.pdf"]);
  });

  it("appends unique files when multiple", () => {
    const a = fakeFile("a.pdf", 10, 1);
    const b = fakeFile("b.pdf", 20, 2);
    const next = mergePickedFiles([a], [a, b], { multiple: true });
    expect(next.files.map((f) => f.name)).toEqual(["a.pdf", "b.pdf"]);
  });

  it("honours maxFiles and counts overflow", () => {
    const next = mergePickedFiles(
      [fakeFile("a.pdf")],
      [fakeFile("b.pdf"), fakeFile("c.pdf")],
      { multiple: true, maxFiles: 2 },
    );
    expect(next.files.map((f) => f.name)).toEqual(["a.pdf", "b.pdf"]);
    expect(next.rejectedOverLimit).toBe(1);
  });

  it("rejects files over maxBytes and keeps current", () => {
    const current = [fakeFile("ok.pdf", 50)];
    const next = mergePickedFiles(current, [fakeFile("huge.pdf", 200)], {
      multiple: true,
      maxBytes: 100,
    });
    expect(next.files.map((f) => f.name)).toEqual(["ok.pdf"]);
    expect(next.rejectedOversize).toEqual(["huge.pdf"]);
  });
});

describe("formatFileSize", () => {
  it("formats bytes and megabytes", () => {
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(2048)).toBe("2.0 KB");
    expect(formatFileSize(2 * 1024 * 1024)).toBe("2.00 MB");
  });
});

describe("bytesToMb", () => {
  it("maps 10 MiB to 10", () => {
    expect(bytesToMb(10 * 1024 * 1024)).toBe(10);
  });
});

describe("getPickedFilePreviewType", () => {
  it("detects pdf, image, and unknown", () => {
    expect(getPickedFilePreviewType(fakeFile("a.pdf"))).toBe("pdf");
    expect(
      getPickedFilePreviewType(
        new File(["x"], "shot.png", { type: "image/png" }),
      ),
    ).toBe("image");
    expect(getPickedFilePreviewType(fakeFile("notes.docx"))).toBeNull();
  });
});
