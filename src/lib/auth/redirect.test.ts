import { describe, expect, it } from "vitest";
import { safeNextPath } from "@/lib/auth/redirect";

describe("safeNextPath", () => {
  it.each([
    ["//evil.com"],
    ["https://evil.com"],
    ["/\\evil.com"],
    ["/login"],
    ["/api/bff/x"],
    [null],
  ])("rejects %s", (value) => {
    expect(safeNextPath(value)).toBe("/");
  });
  it("keeps same-origin paths", () => expect(safeNextPath("/users?page=2")).toBe("/users?page=2"));
});
