import { describe, expect, it } from "vitest";
import { fromSortingState, toSortingState } from "@/lib/table-sort";

const SORTS = ["name.asc", "name.desc"] as const;

describe("table sort", () => {
  it("parses a URL sort", () => {
    expect(toSortingState("name.desc")).toEqual([{ id: "name", desc: true }]);
    expect(toSortingState(null)).toEqual([]);
  });
  it("only returns allowed sorts", () => {
    expect(fromSortingState([{ id: "name", desc: false }], SORTS)).toBe(
      "name.asc",
    );
    expect(fromSortingState([{ id: "email", desc: false }], SORTS)).toBeNull();
    expect(fromSortingState([], SORTS)).toBeNull();
  });
});
