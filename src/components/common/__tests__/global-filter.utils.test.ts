import { describe, expect, it } from "vitest";
import type { FilterConfig } from "@/components/common/type";
import {
  countAppliedFilters,
  countClearableFilters,
  isFilterApplied,
  isFilterClearable,
} from "@/components/common/global-filter.utils";

describe("global-filter.utils defaultValue", () => {
  const dayGroup: FilterConfig = {
    type: "select",
    key: "group",
    value: "day",
    defaultValue: "day",
    options: [
      { label: "Day", value: "day" },
      { label: "Month", value: "month" },
    ],
  };

  const monthGroup: FilterConfig = { ...dayGroup, value: "month" };

  it("treats default as applied but not clearable", () => {
    expect(isFilterApplied(dayGroup)).toBe(true);
    expect(isFilterClearable(dayGroup)).toBe(false);
  });

  it("treats deviation from default as clearable", () => {
    expect(isFilterApplied(monthGroup)).toBe(true);
    expect(isFilterClearable(monthGroup)).toBe(true);
  });

  it("counts applied vs clearable separately", () => {
    const filters = [dayGroup, monthGroup];
    expect(countAppliedFilters(filters)).toBe(2);
    expect(countClearableFilters(filters)).toBe(1);
  });
});
