import { describe, expect, it } from "vitest";
import { resolveTableActionVariant } from "@/components/common/TableActions";

describe("resolveTableActionVariant", () => {
  it("maps view / edit / delete / ready to semantic colors", () => {
    expect(resolveTableActionVariant("view", "outline")).toBe("view");
    expect(resolveTableActionVariant("edit")).toBe("edit");
    expect(resolveTableActionVariant("delete")).toBe("delete");
    expect(resolveTableActionVariant("ready", "outline")).toBe("pdf");
    expect(resolveTableActionVariant("publish")).toBe("pdf");
    expect(resolveTableActionVariant("review", "outline")).toBe("view");
    // Archive has its own colour (question papers / bank), not the fallback.
    expect(resolveTableActionVariant("archive", "outline")).toBe("archive");
  });

  it("keeps unknown keys on the explicit or outline fallback", () => {
    expect(resolveTableActionVariant("custom", "outline")).toBe("outline");
    expect(resolveTableActionVariant("custom", "edit")).toBe("edit");
    expect(resolveTableActionVariant("custom")).toBe("outline");
  });
});
