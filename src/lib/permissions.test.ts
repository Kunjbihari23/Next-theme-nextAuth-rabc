import { describe, expect, it } from "vitest";
import { can, canAny } from "@/lib/permissions";

describe("can()", () => {
  it("grants exact permissions only", () => {
    expect(can(["users.view"], "users.view")).toBe(true);
    expect(can(["users.view"], "users.delete")).toBe(false);
    expect(can(undefined, "users.view")).toBe(false);
  });

  it("treats module.manage as every action of that module", () => {
    expect(can(["users.manage"], "users.delete")).toBe(true);
    expect(can(["users.manage"], "dashboard.view")).toBe(false);
  });

  it("canAny", () => {
    expect(canAny(["dashboard.view"], ["users.view", "dashboard.view"])).toBe(true);
  });
});
